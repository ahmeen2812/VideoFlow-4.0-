import { describe, it, expect, vi, beforeEach } from "vitest";
import { PaddleBillingService } from "@/lib/billing/payment-provider";
import crypto from "crypto";

describe("Paddle Billing Service & Webhook Security", () => {
  const secret = "test_paddle_webhook_secret_key_12345";

  beforeEach(() => {
    process.env.PADDLE_WEBHOOK_SECRET = secret;
  });

  it("successfully verifies valid Paddle v2 webhook signature", () => {
    const rawBody = JSON.stringify({
      event_type: "transaction.completed",
      data: { id: "txn_01test" },
    });
    const ts = Math.floor(Date.now() / 1000).toString();
    const payload = `${ts}:${rawBody}`;
    const h1 = crypto.createHmac("sha256", secret).update(payload).digest("hex");
    const signatureHeader = `ts=${ts};h1=${h1}`;

    const isValid = PaddleBillingService.verifyWebhookSignature(rawBody, signatureHeader);
    expect(isValid).toBe(true);
  });

  it("rejects forged or tampered webhook payloads", () => {
    const rawBody = JSON.stringify({ event_type: "transaction.completed" });
    const tamperedBody = JSON.stringify({ event_type: "transaction.completed", hacked: true });
    const ts = Math.floor(Date.now() / 1000).toString();
    const payload = `${ts}:${rawBody}`;
    const h1 = crypto.createHmac("sha256", secret).update(payload).digest("hex");
    const signatureHeader = `ts=${ts};h1=${h1}`;

    const isValid = PaddleBillingService.verifyWebhookSignature(tamperedBody, signatureHeader);
    expect(isValid).toBe(false);
  });

  it("rejects signatures with missing timestamp or hash", () => {
    const rawBody = "test";
    expect(PaddleBillingService.verifyWebhookSignature(rawBody, "")).toBe(false);
    expect(PaddleBillingService.verifyWebhookSignature(rawBody, "ts=12345")).toBe(false);
    expect(PaddleBillingService.verifyWebhookSignature(rawBody, "h1=abcdef")).toBe(false);
  });

  it("resolves checkout config with monthly and annual price IDs", async () => {
    process.env.PADDLE_PRICE_PRO_MONTHLY = "pri_pro_monthly";
    process.env.PADDLE_PRICE_PRO_ANNUAL = "pri_pro_annual";

    const monthlyConfig = await PaddleBillingService.getCheckoutConfig({
      userId: "user_1",
      userEmail: "test@domain.com",
      planSlug: "pro",
      billingInterval: "month",
    });
    expect(monthlyConfig.priceId).toBe("pri_pro_monthly");

    const annualConfig = await PaddleBillingService.getCheckoutConfig({
      userId: "user_1",
      userEmail: "test@domain.com",
      planSlug: "pro",
      billingInterval: "year",
    });
    expect(annualConfig.priceId).toBe("pri_pro_annual");
  });
});
