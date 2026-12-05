import { prisma } from "../database/prisma";

export type SecurityEventType =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "OTP_REQUESTED"
  | "OTP_VERIFIED"
  | "OTP_FAILED"
  | "ENTITLEMENT_DENIED"
  | "SUSPICIOUS_ACTIVITY"
  | "CSRF_DETECTED"
  | "ADMIN_ACTION"
  | "WEBHOOK_VERIFIED"
  | "WEBHOOK_FAILED"
  | "ACCOUNT_DELETED";

export type SecuritySeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface LogSecurityEventParams {
  userId?: string | null;
  eventType: SecurityEventType;
  severity?: SecuritySeverity;
  ipAddress?: string | null;
  userAgent?: string | null;
  details?: Record<string, any>;
}

export class SecurityLogger {
  /**
   * Logs a security audit event to the database without sensitive data (passwords, tokens).
   */
  public static async log(params: LogSecurityEventParams): Promise<void> {
    try {
      // Sanitize details to never log raw passwords, OTPs, or API secrets
      const sanitizedDetails = { ...(params.details || {}) };
      delete sanitizedDetails.password;
      delete sanitizedDetails.otp;
      delete sanitizedDetails.token;
      delete sanitizedDetails.secret;

      await prisma.securityAuditLog.create({
        data: {
          userId: params.userId || null,
          eventType: params.eventType,
          severity: params.severity || "LOW",
          ipAddress: params.ipAddress || null,
          userAgent: params.userAgent || null,
          detailsJson: Object.keys(sanitizedDetails).length > 0 ? JSON.stringify(sanitizedDetails) : null,
        },
      });
    } catch (err) {
      // Security logger failsafe: never throw to disrupt normal flow, log to stderr
      console.error("[SecurityLogger] Failed to write security event:", err);
    }
  }
}
