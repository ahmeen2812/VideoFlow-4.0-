import { prisma } from "../database/prisma";
import { OfficialApiProvider } from "../providers/official-api-provider";

export interface DiscoverItem {
  id: string;
  url: string;
  title: string;
  author: string;
  thumbnailUrl: string;
  category: string;
  duration: string;
  platform: string;
  viewCount?: string;
  score?: number;
}

export class RecommendationEngine {
  /**
   * Generates a dynamic recommendation feed for a user or returns public Pakistan trending for guests.
   */
  public static async getRecommendations(userId?: string | null, category?: string): Promise<{
    isPersonalized: boolean;
    items: DiscoverItem[];
    userInterests?: string[];
  }> {
    // 1. If not logged in, return curated public trending with Pakistan PK default
    if (!userId) {
      const publicTrending = await OfficialApiProvider.fetchPopularVideos("PK", category);
      return {
        isPersonalized: false,
        items: publicTrending.map((item) => ({
          id: item.id,
          url: item.url,
          title: item.title,
          author: item.channelTitle || "Creator",
          thumbnailUrl: item.thumbnail,
          category: category || "General",
          duration: item.duration || "HD",
          platform: "youtube",
          viewCount: item.views,
          score: 1.0,
        })),
      };
    }

    // 2. Fetch user preferences and recent activity signals
    const preference = await prisma.userPreference.findUnique({
      where: { userId },
    });

    // If user disabled personalization, return public trending
    if (preference && !preference.personalizationEnabled) {
      const publicTrending = await OfficialApiProvider.fetchPopularVideos("PK", category);
      return {
        isPersonalized: false,
        items: publicTrending.map((item) => ({
          id: item.id,
          url: item.url,
          title: item.title,
          author: item.channelTitle || "Creator",
          thumbnailUrl: item.thumbnail,
          category: category || "General",
          duration: item.duration || "HD",
          platform: "youtube",
          viewCount: item.views,
          score: 1.0,
        })),
      };
    }

    const recentSignals = await prisma.userActivitySignal.findMany({
      where: { userId },
      take: 50,
      orderBy: { createdAt: "desc" },
    });

    // Parse user explicit interests
    let explicitInterests: string[] = [];
    try {
      if (preference?.interests) {
        explicitInterests = JSON.parse(preference.interests);
      }
    } catch {}

    // Calculate category affinity weights from activity signals
    const categoryWeights: Record<string, number> = {};
    for (const interest of explicitInterests) {
      categoryWeights[interest] = 5.0; // High base weight for chosen interests
    }

    for (const signal of recentSignals) {
      if (signal.category) {
        categoryWeights[signal.category] = (categoryWeights[signal.category] || 1.0) + 1.5;
      }
    }

    // Fetch pool of candidate items across popular categories
    const candidateCategories = ["all", "music", "technology", "education", "entertainment", "gaming"];
    const candidatePool: DiscoverItem[] = [];

    for (const cat of candidateCategories) {
      const catVideos = await OfficialApiProvider.fetchPopularVideos("PK", cat);
      candidatePool.push(
        ...catVideos.map((item) => ({
          id: item.id,
          url: item.url,
          title: item.title,
          author: item.channelTitle || "Creator",
          thumbnailUrl: item.thumbnail,
          category: cat,
          duration: item.duration || "HD",
          platform: "youtube",
          viewCount: item.views,
        }))
      );
    }

    // Deduplicate candidate pool
    const uniquePool = Array.from(new Map(candidatePool.map((item) => [item.id, item])).values());

    // Score candidates based on affinity weights and slight randomization for freshness
    const scoredItems = uniquePool.map((item) => {
      const weight = categoryWeights[item.category] || 1.0;
      // Add pseudo-random variance (+- 20%) so refreshing introduces new order
      const randomFactor = 0.8 + Math.random() * 0.4;
      const finalScore = weight * randomFactor;
      return {
        ...item,
        score: parseFloat(finalScore.toFixed(2)),
      };
    });

    // Sort descending by score
    scoredItems.sort((a, b) => (b.score || 0) - (a.score || 0));

    return {
      isPersonalized: Object.keys(categoryWeights).length > 0,
      items: scoredItems.slice(0, 24),
      userInterests: explicitInterests,
    };
  }

  /**
   * Records a user interaction signal for personalization.
   */
  public static async recordSignal(params: {
    userId: string;
    actionType: "PASTE_URL" | "QUEUE_ADD" | "DOWNLOAD" | "EXPLORE_CATEGORY" | "SAVE_COLLECTION";
    category?: string;
    platform?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    try {
      await prisma.userActivitySignal.create({
        data: {
          userId: params.userId,
          actionType: params.actionType,
          category: params.category || null,
          platform: params.platform || null,
          metadataJson: params.metadata ? JSON.stringify(params.metadata) : null,
        },
      });
    } catch (err) {
      console.warn("[RecommendationEngine] Failed to record signal:", err);
    }
  }

  /**
   * Resets recommendations and activity signals for a user.
   */
  public static async resetPreferences(userId: string): Promise<void> {
    await prisma.userActivitySignal.deleteMany({ where: { userId } });
    await prisma.userPreference.upsert({
      where: { userId },
      update: { interests: null, favoritePlatforms: null },
      create: { userId, interests: null, favoritePlatforms: null },
    });
  }
}
