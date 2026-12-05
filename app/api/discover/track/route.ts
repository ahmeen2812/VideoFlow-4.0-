import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { RecommendationEngine } from "@/lib/discover/recommendation-engine";

export async function POST(req: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser();
    if (!user) {
      // Ignore guest tracking silently
      return NextResponse.json({ success: true, guest: true });
    }

    const body = await req.json();
    const { actionType, category, platform, metadata } = body;

    if (!actionType) {
      return NextResponse.json({ error: "Missing actionType" }, { status: 400 });
    }

    await RecommendationEngine.recordSignal({
      userId: user.id,
      actionType,
      category,
      platform,
      metadata,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to record signal" }, { status: 500 });
  }
}
