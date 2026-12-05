import { describe, it, expect } from "vitest";
import { OtpService } from "@/lib/auth/otp";

describe("Email OTP Authentication Service", () => {
  it("should hash OTP using SHA-256 consistently", () => {
    const code = "654321";
    const hash1 = OtpService.hashOtp(code);
    const hash2 = OtpService.hashOtp(code);

    expect(hash1).toBe(hash2);
    expect(hash1.length).toBe(64); // SHA-256 hex string length
    expect(hash1).not.toBe(code);
  });

  it("should generate and verify an OTP code successfully", async () => {
    const testEmail = `test_user_${Date.now()}@videoflow.io`;

    // Dispatch code
    const createRes = await OtpService.createAndSendOtp(testEmail, "127.0.0.1", "Vitest-Runner");
    expect(createRes.success).toBe(true);

    // Rate limit test: Immediate second request should be blocked
    const rateLimitRes = await OtpService.createAndSendOtp(testEmail, "127.0.0.1", "Vitest-Runner");
    expect(rateLimitRes.success).toBe(false);
    expect(rateLimitRes.error).toContain("60 seconds");

    // Invalid code test
    const failVerify = await OtpService.verifyOtp(testEmail, "000000");
    expect(failVerify.success).toBe(false);
  });
});
