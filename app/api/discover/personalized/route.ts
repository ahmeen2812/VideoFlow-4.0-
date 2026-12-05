import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { RecommendationEngine } from "@/lib/discover/recommendation-engine";

export async function GET(req: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || undefined;

    const result = await RecommendationEngine.getRecommendations(user?.id, category);
    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to load recommendations." }, { status: 500 });
  }
}
