import crypto from "crypto";
import { prisma } from "../database/prisma";
import { SecurityLogger } from "../security/audit";

export interface CreateCheckoutParams {
  userId: string;
  userEmail: string;
  planSlug: string;
  billingInterval: "month" | "year";
}

export interface PaddleCheckoutConfig {
  environment: "sandbox" | "production";
  clientToken?: string;
  priceId?: string;
  customerEmail: string;
  customData: {
    userId: string;
    planSlug: string;
    billingInterval: string;
  };
}

export class PaddleBillingService {
  /**
   * Resolves price ID and config for Paddle.js overlay checkout.
   */
  public static async getCheckoutConfig(params: CreateCheckoutParams): Promise<PaddleCheckoutConfig> {
    const environment = ((process.env.PADDLE_ENVIRONMENT || process.env.PADDLE_ENV) as "sandbox" | "production") || "sandbox";
    const clientToken = process.env.PADDLE_CLIENT_TOKEN || process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || undefined;

    let priceId: string | undefined;
    if (params.planSlug === "studio") {
      priceId =
        params.billingInterval === "year"
          ? process.env.PADDLE_PRICE_STUDIO_ANNUAL || process.env.PADDLE_STUDIO_PRICE_ID
          : process.env.PADDLE_PRICE_STUDIO_MONTHLY || process.env.PADDLE_STUDIO_PRICE_ID;
    } else {
      priceId =
        params.billingInterval === "year"
          ? process.env.PADDLE_PRICE_PRO_ANNUAL || process.env.PADDLE_PRO_PRICE_ID
          : process.env.PADDLE_PRICE_PRO_MONTHLY || process.env.PADDLE_PRO_PRICE_ID;
    }

    return {
      environment,
      clientToken,
      priceId,
      customerEmail: params.userEmail,
      customData: {
        userId: params.userId,
        planSlug: params.planSlug,
        billingInterval: params.billingInterval,
      },
    };
  }

  /**
   * Verifies official Paddle webhook signature.
   * Paddle v2 header format: ts=<timestamp>;h1=<hmac_sha256>
   */
  public static verifyWebhookSignature(rawBody: string, signatureHeader?: string | null): boolean {
    const secret = process.env.PADDLE_WEBHOOK_SECRET;
    if (!secret || !signatureHeader) return false;

    try {
      const parts = signatureHeader.split(";").reduce((acc, part) => {
        const [k, v] = part.split("=");
        if (k && v) acc[k.trim()] = v.trim();
        return acc;
      }, {} as Record<string, string>);

      const ts = parts["ts"];
      const h1 = parts["h1"];
      if (!ts || !h1) return false;

      // Construct signed payload per Paddle specifications: ts:body
      const payload = `${ts}:${rawBody}`;
      const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");

      return crypto.timingSafeEqual(Buffer.from(h1), Buffer.from(expected));
    } catch {
      return false;
    }
  }

  /**
   * Processes verified Paddle webhook events with idempotency and audit tracking.
   */
  public static async handleWebhookEvent(event: any): Promise<{ handled: boolean; status: string }> {
    const eventType = event.event_type || event.type;
    const eventData = event.data || {};
    const eventId = event.event_id || eventData.id || `evt_${Date.now()}`;

    // 1. Transaction Completed
    if (eventType === "transaction.completed") {
      const transactionId = eventData.id;
      const customData = eventData.custom_data || {};
      const userId = customData.userId;
      const planSlug = customData.planSlug || "pro";
      const interval = customData.billingInterval || "month";

      if (!userId) {
        return { handled: false, status: "NO_USER_REFERENCE" };
      }

      // Check idempotency: avoid double-crediting
      const existingTx = await prisma.paymentTransaction.findUnique({
        where: { transactionId },
      });
      if (existingTx) {
        return { handled: true, status: "ALREADY_PROCESSED" };
      }

      const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: planSlug } });
      if (!plan) {
        return { handled: false, status: "INVALID_PLAN" };
      }

      const amount = eventData.details?.totals?.total
        ? parseInt(eventData.details.totals.total, 10)
        : plan.priceMonthly;
      const currency = eventData.currency_code || plan.currency;

      const subscriptionId = eventData.subscription_id || null;
      const periodDays = interval === "year" ? 365 : 30;
      const currentPeriodEnd = new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000);

      // Upsert User Subscription
      const sub = await prisma.userSubscription.upsert({
        where: { userId },
        update: {
          planId: plan.id,
          status: "ACTIVE",
          billingInterval: interval,
          paymentProvider: "PADDLE",
          providerSubscriptionId: subscriptionId,
          providerCustomerId: eventData.customer_id || null,
          currentPeriodStart: new Date(),
          currentPeriodEnd,
          cancelAtPeriodEnd: false,
        },
        create: {
          userId,
          planId: plan.id,
          status: "ACTIVE",
          billingInterval: interval,
          paymentProvider: "PADDLE",
          providerSubscriptionId: subscriptionId,
          providerCustomerId: eventData.customer_id || null,
          currentPeriodStart: new Date(),
          currentPeriodEnd,
        },
      });

      // Update user plan entitlement
      await prisma.user.update({
        where: { id: userId },
        data: { planSlug: plan.slug },
      });

      // Record transaction
      await prisma.paymentTransaction.create({
        data: {
          userId,
          subscriptionId: sub.id,
          provider: "PADDLE",
          transactionId,
          amount,
          currency,
          status: "SUCCEEDED",
          metadataJson: JSON.stringify(eventData),
        },
      });

      await SecurityLogger.log({
        userId,
        eventType: "WEBHOOK_VERIFIED",
        severity: "LOW",
        details: { action: "TRANSACTION_COMPLETED", plan: planSlug, transactionId },
      });

      return { handled: true, status: "SUBSCRIPTION_ACTIVATED" };
    }

    // 2. Subscription Created or Updated
    if (eventType === "subscription.created" || eventType === "subscription.updated") {
      const subscriptionId = eventData.id;
      const status = eventData.status?.toUpperCase() || "ACTIVE";
      const customData = eventData.custom_data || {};
      const userId = customData.userId;

      if (userId) {
        const nextBilledAt = eventData.next_billed_at
          ? new Date(eventData.next_billed_at)
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        await prisma.userSubscription.updateMany({
          where: { userId },
          data: {
            status: status === "ACTIVE" ? "ACTIVE" : status,
            providerSubscriptionId: subscriptionId,
            currentPeriodEnd: nextBilledAt,
          },
        });
      }

      return { handled: true, status: `SUBSCRIPTION_${status}` };
    }

    // 3. Subscription Canceled
    if (eventType === "subscription.canceled") {
      const subscriptionId = eventData.id;
      const customData = eventData.custom_data || {};
      const userId = customData.userId;

      if (userId) {
        await prisma.userSubscription.updateMany({
          where: { userId },
          data: {
            status: "CANCELLED",
            cancelAtPeriodEnd: true,
          },
        });

        // Demote user to free plan if immediate cancellation
        if (eventData.immediately) {
          await prisma.user.update({
            where: { id: userId },
            data: { planSlug: "free" },
          });
        }
      }

      return { handled: true, status: "SUBSCRIPTION_CANCELED" };
    }

    // 4. Payment Failed
    if (eventType === "transaction.payment_failed") {
      const customData = eventData.custom_data || {};
      const userId = customData.userId;

      if (userId) {
        await prisma.userSubscription.updateMany({
          where: { userId },
          data: { status: "PAST_DUE" },
        });

        await SecurityLogger.log({
          userId,
          eventType: "WEBHOOK_VERIFIED",
          severity: "MEDIUM",
          details: { action: "PAYMENT_FAILED", transactionId: eventData.id },
        });
      }

      return { handled: true, status: "PAYMENT_FAILED_RECORDED" };
    }

    return { handled: false, status: "UNHANDLED_EVENT_TYPE" };
  }
}
