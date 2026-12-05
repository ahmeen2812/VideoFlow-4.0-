import { NextRequest, NextResponse } from "next/server";
import { OtpService } from "@/lib/auth/otp";
import { AuthService } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";
import { SecurityLogger } from "@/lib/security/audit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || req.ip || "127.0.0.1";
  const userAgent = req.headers.get("user-agent") || "";

  try {
    const body = await req.json();
    const { email, otp } = body;

    if (!email || !otp || typeof email !== "string" || typeof otp !== "string") {
      return NextResponse.json({ error: "Email and verification code are required." }, { status: 400 });
    }

    const verification = await OtpService.verifyOtp(email, otp, ip, userAgent);
    if (!verification.success) {
      return NextResponse.json({ error: verification.error }, { status: 400 });
    }

    // Find or create user
    const normalizedEmail = email.trim().toLowerCase();
    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (user) {
      if (user.isSuspended) {
        return NextResponse.json({ error: "This account has been suspended." }, { status: 403 });
      }
    } else {
      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          name: normalizedEmail.split("@")[0],
          authProvider: "EMAIL_OTP",
          planSlug: "free",
          dailyJobsLimit: 10,
        },
      });

      const freePlan = await prisma.subscriptionPlan.findUnique({ where: { slug: "free" } });
      if (freePlan) {
        await prisma.userSubscription.create({
          data: {
            userId: user.id,
            planId: freePlan.id,
            status: "ACTIVE",
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
        });
      }
    }

    // Establish session cookie
    await AuthService.createSessionCookie(user.id, user.role, ip, userAgent);

    await SecurityLogger.log({
      userId: user.id,
      eventType: "LOGIN_SUCCESS",
      severity: "LOW",
      ipAddress: ip,
      userAgent,
      details: { method: "EMAIL_OTP", email: user.email },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        planSlug: user.planSlug,
      },
    });
  } catch (err: any) {
    console.error("[OTP Verify Error]:", err);
    return NextResponse.json({ error: "Failed to verify code." }, { status: 500 });
  }
}
