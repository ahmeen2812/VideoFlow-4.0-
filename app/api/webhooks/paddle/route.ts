import { NextRequest, NextResponse } from "next/server";
import { PaddleBillingService } from "@/lib/billing/payment-provider";
import { SecurityLogger } from "@/lib/security/audit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || req.ip || "127.0.0.1";
  const userAgent = req.headers.get("user-agent") || "";

  try {
    const rawBody = await req.text();
    const signatureHeader = req.headers.get("paddle-signature");

    // 1. Verify official Paddle webhook signature
    // In production or when PADDLE_WEBHOOK_SECRET is set, signature is mandatory
    if (process.env.PADDLE_WEBHOOK_SECRET) {
      const isValid = PaddleBillingService.verifyWebhookSignature(rawBody, signatureHeader);
      if (!isValid) {
        await SecurityLogger.log({
          eventType: "WEBHOOK_FAILED",
          severity: "HIGH",
          ipAddress: ip,
          userAgent,
          details: { provider: "PADDLE", reason: "Invalid Paddle-Signature header" },
        });
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
      }
    }

    // 2. Parse event payload
    const event = JSON.parse(rawBody || "{}");

    // 3. Process event through PaddleBillingService
    const result = await PaddleBillingService.handleWebhookEvent(event);

    return NextResponse.json({
      received: true,
      handled: result.handled,
      status: result.status,
    });
  } catch (err: any) {
    console.error("[Paddle Webhook Error]:", err);
    await SecurityLogger.log({
      eventType: "WEBHOOK_FAILED",
      severity: "MEDIUM",
      ipAddress: ip,
      userAgent,
      details: { error: err.message },
    });
    return NextResponse.json({ error: "Webhook processing error" }, { status: 400 });
  }
}
