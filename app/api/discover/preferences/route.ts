import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";
import { RecommendationEngine } from "@/lib/discover/recommendation-engine";

export async function GET() {
  try {
    const user = await AuthService.getCurrentUser();
    if (!user) {
      return NextResponse.json({ preferences: null });
    }

    const pref = await prisma.userPreference.findUnique({
      where: { userId: user.id },
    });

    return NextResponse.json({
      success: true,
      preferences: pref
        ? {
            personalizationEnabled: pref.personalizationEnabled,
            interests: pref.interests ? JSON.parse(pref.interests) : [],
            favoritePlatforms: pref.favoritePlatforms ? JSON.parse(pref.favoritePlatforms) : [],
          }
        : {
            personalizationEnabled: true,
            interests: [],
            favoritePlatforms: [],
          },
    });
  } catch {
    return NextResponse.json({ error: "Failed to load preferences" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action, personalizationEnabled, interests, favoritePlatforms } = body;

    if (action === "reset") {
      await RecommendationEngine.resetPreferences(user.id);
      return NextResponse.json({ success: true, message: "Recommendations and interests reset." });
    }

    const updated = await prisma.userPreference.upsert({
      where: { userId: user.id },
      update: {
        personalizationEnabled: personalizationEnabled !== undefined ? personalizationEnabled : true,
        interests: interests ? JSON.stringify(interests) : undefined,
        favoritePlatforms: favoritePlatforms ? JSON.stringify(favoritePlatforms) : undefined,
      },
      create: {
        userId: user.id,
        personalizationEnabled: personalizationEnabled !== undefined ? personalizationEnabled : true,
        interests: interests ? JSON.stringify(interests) : null,
        favoritePlatforms: favoritePlatforms ? JSON.stringify(favoritePlatforms) : null,
      },
    });

    return NextResponse.json({ success: true, preferences: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update preferences" }, { status: 500 });
  }
}
