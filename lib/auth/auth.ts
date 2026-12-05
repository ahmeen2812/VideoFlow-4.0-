import { prisma } from "../database/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { SecurityLogger } from "../security/audit";

const JWT_SECRET = process.env.SESSION_SECRET || "default_development_secret_change_in_production_key_64";
const COOKIE_NAME = "vf_session_token";

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  isSuspended: boolean;
  dailyJobsLimit: number;
  planSlug: string;
}

export class AuthService {
  public static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(12);
    return bcrypt.hash(password, salt);
  }

  public static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  public static createToken(payload: { userId: string; role: string }): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
  }

  public static verifyToken(token: string): { userId: string; role: string } | null {
    try {
      return jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
    } catch {
      return null;
    }
  }

  /**
   * Establishes a database-backed session and sets a secure HttpOnly cookie.
   */
  public static async createSessionCookie(
    userId: string,
    role: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<string> {
    const token = this.createToken({ userId, role });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Save session in database for tracking & revocation
    await prisma.session.create({
      data: {
        userId,
        token,
        expiresAt,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
      },
    });

    const cookieStore = cookies();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return token;
  }

  /**
   * Clears the session cookie and removes the session record from the database.
   */
  public static async clearSession(): Promise<void> {
    try {
      const cookieStore = cookies();
      const token = cookieStore.get(COOKIE_NAME)?.value;
      if (token) {
        await prisma.session.deleteMany({ where: { token } });
      }
      cookieStore.delete(COOKIE_NAME);
    } catch {
      // Ignored if cookie not found
    }
  }

  /**
   * Revokes all active sessions for a given user (e.g. on password change or security alert).
   */
  public static async revokeAllUserSessions(userId: string): Promise<void> {
    await prisma.session.deleteMany({ where: { userId } });
    const cookieStore = cookies();
    cookieStore.delete(COOKIE_NAME);
  }

  /**
   * Retrieves the currently authenticated user from the active session cookie.
   */
  public static async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const cookieStore = cookies();
      const token = cookieStore.get(COOKIE_NAME)?.value;
      if (!token) return null;

      const payload = this.verifyToken(token);
      if (!payload) return null;

      // Verify session exists and is active in database
      const activeSession = await prisma.session.findUnique({
        where: { token },
      });
      if (!activeSession || activeSession.expiresAt < new Date()) {
        return null;
      }

      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isSuspended: true,
          dailyJobsLimit: true,
          planSlug: true,
        },
      });

      if (!user || user.isSuspended) return null;
      return user;
    } catch {
      return null;
    }
  }

  public static async requireUser(): Promise<AuthUser> {
    const user = await this.getCurrentUser();
    if (!user) {
      throw new Error("Authentication required.");
    }
    return user;
  }

  public static async requireAdmin(): Promise<AuthUser> {
    const user = await this.requireUser();
    if (user.role !== "ADMIN") {
      throw new Error("Administrative privileges required.");
    }
    return user;
  }

  /**
   * Securely verifies a Google ID token with Google's public tokeninfo endpoint.
   */
  public static async verifyGoogleIdToken(idToken: string): Promise<{
    email: string;
    name: string;
    googleId: string;
    picture?: string;
  } | null> {
    try {
      const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
      if (!response.ok) return null;

      const data = await response.json();
      if (!data.email || !data.sub) return null;

      // If client ID is configured in production, ensure audience matches
      if (process.env.GOOGLE_CLIENT_ID && data.aud !== process.env.GOOGLE_CLIENT_ID) {
        console.warn("[AuthService] Google token audience mismatch");
        return null;
      }

      return {
        email: data.email.toLowerCase(),
        name: data.name || data.email.split("@")[0],
        googleId: data.sub,
        picture: data.picture,
      };
    } catch (err) {
      console.error("[AuthService] Google token verification error:", err);
      return null;
    }
  }
}

export { COOKIE_NAME };
