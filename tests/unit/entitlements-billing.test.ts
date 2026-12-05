import { describe, it, expect } from "vitest";
import { EntitlementsEngine } from "@/lib/billing/entitlements";
import { PaddleBillingService } from "@/lib/billing/payment-provider";
import crypto from "crypto";

describe("Entitlements & Subscription Billing", () => {
  it("should return default free limits for unauthenticated guests", async () => {
    const limits = await EntitlementsEngine.getUserPlan(null);
    expect(limits.planSlug).toBe("free");
    expect(limits.dailyDownloadsLimit).toBe(10);
    expect(limits.batchUrlsLimit).toBe(1);
    expect(limits.canUseChannelExplorer).toBe(false);
  });

  it("should prevent guests from exceeding free batch limits", async () => {
    await expect(EntitlementsEngine.assertCanBatch(5, null)).rejects.toThrow(/allows up to 1 URLs/);
  });

  it("should prevent free users from using Channel Explorer", async () => {
    await expect(EntitlementsEngine.assertCanUseChannelExplorer(null)).rejects.toThrow(
      /premium feature available on Pro and Studio plans/
    );
  });

  it("should verify Paddle Billing webhook signatures correctly", () => {
    process.env.PADDLE_WEBHOOK_SECRET = "test_paddle_secret_123";
    const rawBody = JSON.stringify({ event_type: "transaction.completed", id: "123" });
    const ts = Math.floor(Date.now() / 1000).toString();
    const payload = `${ts}:${rawBody}`;
    const h1 = crypto.createHmac("sha256", "test_paddle_secret_123").update(payload).digest("hex");
    const signature = `ts=${ts};h1=${h1}`;

    const isValid = PaddleBillingService.verifyWebhookSignature(rawBody, signature);
    expect(isValid).toBe(true);

    const isInvalid = PaddleBillingService.verifyWebhookSignature(rawBody, "ts=123;h1=invalid_signature");
    expect(isInvalid).toBe(false);
  });
});
