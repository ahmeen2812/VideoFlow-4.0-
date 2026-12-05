import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";
import { SecurityLogger } from "@/lib/security/audit";

export const dynamic = "force-dynamic";

/**
 * GET /api/auth/google/callback
 * Exchanges the Google authorization code for access & ID tokens,
 * verifies user credentials, upserts user, establishes session, and redirects to dashboard.
 */
export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || req.ip || "127.0.0.1";
  const userAgent = req.headers.get("user-agent") || "";
  const baseUrl = process.env.APP_URL || req.nextUrl.origin;
  const callbackUrl = `${baseUrl}/api/auth/google/callback`;

  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  // Handle provider denial or error
  if (errorParam) {
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(`Google error: ${errorParam}`)}`, baseUrl)
    );
  }

  // Validate CSRF state
  const stateCookie = req.cookies.get("vf_oauth_state")?.value;
  if (!state || !stateCookie || state !== stateCookie) {
    await SecurityLogger.log({
      eventType: "CSRF_DETECTED",
      severity: "HIGH",
      ipAddress: ip,
      userAgent,
      details: { reason: "OAuth state mismatch or expired", stateProvided: state },
    });
    return NextResponse.redirect(new URL("/login?error=invalid_state", baseUrl));
  }

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=missing_code", baseUrl));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/login?error=google_not_configured", baseUrl));
  }

  try {
    // 1. Exchange authorization code for tokens
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: "authorization_code",
      }).toString(),
    });

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text();
      console.error("[Google OAuth Token Exchange Error]:", errText);
      return NextResponse.redirect(new URL("/login?error=token_exchange_failed", baseUrl));
    }

    const tokens = await tokenResponse.json();

    // 2. Retrieve user identity using id_token or userinfo endpoint
    let email: string = "";
    let name: string = "";
    let googleId: string = "";

    if (tokens.id_token) {
      const verified = await AuthService.verifyGoogleIdToken(tokens.id_token);
      if (verified) {
        email = verified.email;
        name = verified.name;
        googleId = verified.googleId;
      }
    }

    if (!email && tokens.access_token) {
      const userinfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      if (userinfoRes.ok) {
        const u = await userinfoRes.json();
        email = (u.email || "").toLowerCase();
        name = u.name || email.split("@")[0];
        googleId = u.sub || "";
      }
    }

    if (!email || !googleId) {
      return NextResponse.redirect(new URL("/login?error=unable_to_retrieve_profile", baseUrl));
    }

    // 3. Find or create user
    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId }, { email }],
      },
    });

    if (user) {
      if (user.isSuspended) {
        return NextResponse.redirect(new URL("/login?error=account_suspended", baseUrl));
      }

      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId, authProvider: "GOOGLE" },
        });
      }
    } else {
      user = await prisma.user.create({
        data: {
          email,
          name: name || email.split("@")[0],
          googleId,
          authProvider: "GOOGLE",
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

    // 4. Create database session & set cookie
    await AuthService.createSessionCookie(user.id, user.role, ip, userAgent);

    await SecurityLogger.log({
      userId: user.id,
      eventType: "LOGIN_SUCCESS",
      severity: "LOW",
      ipAddress: ip,
      userAgent,
      details: { method: "GOOGLE_OAUTH_REDIRECT", email: user.email },
    });

    const redirectTarget = user.role === "ADMIN" ? "/admin" : "/dashboard";
    const response = NextResponse.redirect(new URL(redirectTarget, baseUrl));

    // Clear the CSRF state cookie
    response.cookies.delete("vf_oauth_state");

    return response;
  } catch (err) {
    console.error("[Google OAuth Callback Exception]:", err);
    return NextResponse.redirect(new URL("/login?error=oauth_internal_error", baseUrl));
  }
}
