import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export async function GET() {
  try {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { priceMonthly: "asc" },
    });

    const user = await AuthService.getCurrentUser();

    return NextResponse.json({
      success: true,
      plans,
      currentPlanSlug: user?.planSlug || "free",
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to load plans" }, { status: 500 });
  }
}
