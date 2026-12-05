import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  try {
    const user = await AuthService.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sub = await prisma.userSubscription.findUnique({
      where: { userId: user.id },
      include: {
        plan: true,
        transactions: {
          take: 10,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    const plan = sub?.plan || (await prisma.subscriptionPlan.findUnique({ where: { slug: user.planSlug } }));

    return NextResponse.json({
      success: true,
      subscription: sub,
      plan,
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to retrieve subscription" }, { status: 500 });
  }
}
