import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";
import { SecurityLogger } from "@/lib/security/audit";

export async function POST() {
  try {
    const user = await AuthService.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sub = await prisma.userSubscription.findUnique({
      where: { userId: user.id },
    });
    if (!sub) {
      return NextResponse.json({ error: "No active subscription found." }, { status: 404 });
    }

    // Mark subscription to cancel at period end
    await prisma.userSubscription.update({
      where: { userId: user.id },
      data: { cancelAtPeriodEnd: true },
    });

    await SecurityLogger.log({
      userId: user.id,
      eventType: "ADMIN_ACTION",
      severity: "LOW",
      details: { action: "CANCEL_SUBSCRIPTION_AT_PERIOD_END", email: user.email },
    });

    return NextResponse.json({
      success: true,
      message: "Subscription set to cancel at the end of the current billing cycle.",
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update subscription." }, { status: 500 });
  }
}
