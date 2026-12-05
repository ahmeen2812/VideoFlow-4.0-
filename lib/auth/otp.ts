import crypto from "crypto";
import { prisma } from "../database/prisma";
import { SecurityLogger } from "../security/audit";

const OTP_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RATE_LIMIT_SECONDS = 60;

export class OtpService {
  /**
   * Hashes an OTP string with SHA-256 so raw codes are never stored in plaintext.
   */
  public static hashOtp(otp: string): string {
    return crypto.createHash("sha256").update(otp.trim()).digest("hex");
  }

  /**
   * Generates a 6-digit numeric OTP and saves its hash with expiry in the database.
   */
  public static async createAndSendOtp(
    email: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<{ success: boolean; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Rate limiting check: check if code requested in the last 60 seconds
    const recentCode = await prisma.verificationCode.findFirst({
      where: {
        email: normalizedEmail,
        createdAt: { gte: new Date(Date.now() - RATE_LIMIT_SECONDS * 1000) },
      },
      orderBy: { createdAt: "desc" },
    });

    if (recentCode) {
      await SecurityLogger.log({
        eventType: "SUSPICIOUS_ACTIVITY",
        severity: "LOW",
        ipAddress,
        userAgent,
        details: { reason: "OTP request rate limit hit", email: normalizedEmail },
      });
      return {
        success: false,
        error: "Please wait 60 seconds before requesting another verification code.",
      };
    }

    // 2. Generate cryptographically strong 6-digit OTP
    const rawOtp = crypto.randomInt(100000, 999999).toString();
    const codeHash = this.hashOtp(rawOtp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // 3. Save to database
    await prisma.verificationCode.create({
      data: {
        email: normalizedEmail,
        codeHash,
        expiresAt,
        ipAddress: ipAddress || null,
        maxAttempts: MAX_ATTEMPTS,
      },
    });

    // 4. Send code via configured provider
    await this.deliverOtp(normalizedEmail, rawOtp);

    await SecurityLogger.log({
      eventType: "OTP_REQUESTED",
      severity: "LOW",
      ipAddress,
      userAgent,
      details: { email: normalizedEmail },
    });

    return { success: true };
  }

  /**
   * Verifies the provided OTP code against the latest valid code hash.
   */
  public static async verifyOtp(
    email: string,
    providedOtp: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<{ success: boolean; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const providedHash = this.hashOtp(providedOtp);

    // Find the latest active verification record
    const record = await prisma.verificationCode.findFirst({
      where: {
        email: normalizedEmail,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!record) {
      await SecurityLogger.log({
        eventType: "OTP_FAILED",
        severity: "MEDIUM",
        ipAddress,
        userAgent,
        details: { reason: "No active code or expired", email: normalizedEmail },
      });
      return { success: false, error: "Verification code has expired or is invalid. Please request a new one." };
    }

    // Check max attempts
    if (record.attempts >= record.maxAttempts) {
      await prisma.verificationCode.update({
        where: { id: record.id },
        data: { isUsed: true },
      });

      await SecurityLogger.log({
        eventType: "OTP_FAILED",
        severity: "HIGH",
        ipAddress,
        userAgent,
        details: { reason: "Maximum OTP attempts exceeded", email: normalizedEmail },
      });

      return { success: false, error: "Too many incorrect attempts. Please request a new verification code." };
    }

    // Compare constant time
    const matches = crypto.timingSafeEqual(
      Buffer.from(providedHash),
      Buffer.from(record.codeHash)
    );

    if (!matches) {
      await prisma.verificationCode.update({
        where: { id: record.id },
        data: { attempts: record.attempts + 1 },
      });

      await SecurityLogger.log({
        eventType: "OTP_FAILED",
        severity: "MEDIUM",
        ipAddress,
        userAgent,
        details: { attemptsRemaining: record.maxAttempts - (record.attempts + 1), email: normalizedEmail },
      });

      return {
        success: false,
        error: `Invalid verification code. ${record.maxAttempts - (record.attempts + 1)} attempts remaining.`,
      };
    }

    // Mark as used
    await prisma.verificationCode.update({
      where: { id: record.id },
      data: { isUsed: true },
    });

    await SecurityLogger.log({
      eventType: "OTP_VERIFIED",
      severity: "LOW",
      ipAddress,
      userAgent,
      details: { email: normalizedEmail },
    });

    return { success: true };
  }

  /**
   * Dispatches OTP via configured mail driver or outputs to server console in development.
   */
  private static async deliverOtp(email: string, otp: string): Promise<void> {
    const provider = process.env.EMAIL_PROVIDER || "console";

    if (provider === "console" || process.env.NODE_ENV !== "production") {
      console.log("\n=======================================================");
      console.log(`[VideoFlow OTP] Destination: ${email}`);
      console.log(`[VideoFlow OTP] Your Verification Code is: ${otp}`);
      console.log(`[VideoFlow OTP] Valid for ${OTP_EXPIRY_MINUTES} minutes.`);
      console.log("=======================================================\n");
      return;
    }

    // If SMTP or API provider is configured, dispatch here
    if (provider === "resend" && process.env.EMAIL_API_KEY) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.EMAIL_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || "VideoFlow <no-reply@videoflow.io>",
            to: email,
            subject: "Your VideoFlow Verification Code",
            html: `
              <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #E5E5E5; border-radius: 8px;">
                <h2 style="color: #171717; margin-bottom: 12px;">Sign in to VideoFlow</h2>
                <p style="color: #737373; font-size: 14px;">Enter the following verification code to authenticate your account:</p>
                <div style="background: #F7F7F5; padding: 16px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #171717; margin: 20px 0; border-radius: 6px;">
                  ${otp}
                </div>
                <p style="color: #737373; font-size: 12px;">This code will expire in ${OTP_EXPIRY_MINUTES} minutes. If you did not request this, you can safely ignore this email.</p>
              </div>
            `,
          }),
        });
      } catch (err) {
        console.error("[OtpService] Failed to send email via Resend:", err);
      }
    }
  }
}
