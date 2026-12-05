import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { SecurityLogger } from "@/lib/security/audit";

export async function POST() {
  try {
    const user = await AuthService.getCurrentUser();
    if (user) {
      await AuthService.revokeAllUserSessions(user.id);
      await SecurityLogger.log({
        userId: user.id,
        eventType: "ADMIN_ACTION",
        severity: "LOW",
        details: { action: "REVOKE_ALL_SESSIONS", email: user.email },
      });
    } else {
      await AuthService.clearSession();
    }
    return NextResponse.json({ success: true, message: "Logged out from all devices." });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to revoke sessions." }, { status: 500 });
  }
}
