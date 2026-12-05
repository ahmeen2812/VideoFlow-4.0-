import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";
import { SecurityLogger } from "@/lib/security/audit";
import crypto from "crypto";

/**
 * GET /api/auth/google
 * Initiates the Google OAuth 2.0 Authorization Code flow.
 * Redirects the user to Google's consent screen.
 */
export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const baseUrl = process.env.APP_URL || req.nextUrl.origin;
  const callbackUrl = `${baseUrl}/api/auth/google/callback`;

  if (!clientId || clientId.trim() === "") {
    // If not configured, redirect back to login with informative query parameter
    return NextResponse.redirect(new URL("/login?error=google_not_configured", baseUrl));
  }

  // Generate cryptographic state for CSRF protection
  const state = crypto.randomBytes(32).toString("hex");

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", callbackUrl);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("access_type", "offline");
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleAuthUrl.toString());

  // Store CSRF state in secure HttpOnly cookie for 10 minutes
  response.cookies.set("vf_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 10,
  });

  return response;
}

/**
 * POST /api/auth/google
 * Handles client-side Google One Tap / Google Identity Services ID Token authentication.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || req.ip || "127.0.0.1";
  const userAgent = req.headers.get("user-agent") || "";

  try {
    const body = await req.json();
    const { idToken } = body;

    if (!idToken || typeof idToken !== "string") {
      return NextResponse.json({ error: "Missing Google ID token." }, { status: 400 });
    }

    // Verify token with Google's endpoint
    const googleUser = await AuthService.verifyGoogleIdToken(idToken);
    if (!googleUser) {
      await SecurityLogger.log({
        eventType: "LOGIN_FAILED",
        severity: "MEDIUM",
        ipAddress: ip,
        userAgent,
        details: { reason: "Invalid or forged Google ID token" },
      });
      return NextResponse.json({ error: "Invalid Google token." }, { status: 401 });
    }

    // Find existing user by Google ID or by email
    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId: googleUser.googleId }, { email: googleUser.email }],
      },
    });

    if (user) {
      if (user.isSuspended) {
        return NextResponse.json({ error: "This account has been suspended." }, { status: 403 });
      }

      // Link googleId if not linked yet
      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId: googleUser.googleId, authProvider: "GOOGLE" },
        });
      }
    } else {
      // Create new user account
      user = await prisma.user.create({
        data: {
          email: googleUser.email,
          name: googleUser.name,
          googleId: googleUser.googleId,
          authProvider: "GOOGLE",
          planSlug: "free",
          dailyJobsLimit: 10,
        },
      });

      // Assign default free subscription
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
      details: { method: "GOOGLE_OAUTH", email: user.email },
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
    console.error("[Google Auth Error]:", err);
    return NextResponse.json({ error: "Google authentication failed. Please try again." }, { status: 500 });
  }
}
