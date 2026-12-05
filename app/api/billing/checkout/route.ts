import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { PaddleBillingService } from "@/lib/billing/payment-provider";

export async function POST(req: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required to subscribe. Please log in or register." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { planSlug, billingInterval } = body;

    if (!planSlug || !["pro", "studio"].includes(planSlug)) {
      return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
    }

    const config = await PaddleBillingService.getCheckoutConfig({
      userId: user.id,
      userEmail: user.email,
      planSlug,
      billingInterval: billingInterval === "year" ? "year" : "month",
    });

    return NextResponse.json({
      success: true,
      config,
    });
  } catch (err: any) {
    console.error("[Paddle Checkout Config Error]:", err);
    return NextResponse.json({ error: err.message || "Failed to prepare Paddle checkout." }, { status: 500 });
  }
}
