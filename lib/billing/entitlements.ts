import { prisma } from "../database/prisma";
import { AuthService } from "../auth/auth";
import { SecurityLogger } from "../security/audit";

export interface PlanLimits {
  planSlug: string;
  planName: string;
  dailyDownloadsLimit: number;
  batchUrlsLimit: number;
  maxConcurrentJobs: number;
  canUseChannelExplorer: boolean;
  canUsePlaylistExplorer: boolean;
  canSaveCollections: boolean;
  priorityQueue: boolean;
  historyRetentionDays: number;
}

export class EntitlementsEngine {
  /**
   * Retrieves the active plan limits for a user (or default free plan for guests/unsubscribed users).
   */
  public static async getUserPlan(userId?: string | null): Promise<PlanLimits> {
    const fallbackFree: PlanLimits = {
      planSlug: "free",
      planName: "Free",
      dailyDownloadsLimit: 10,
      batchUrlsLimit: 1,
      maxConcurrentJobs: 1,
      canUseChannelExplorer: false,
      canUsePlaylistExplorer: false,
      canSaveCollections: false,
      priorityQueue: false,
      historyRetentionDays: 7,
    };

    if (!userId) return fallbackFree;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        subscription: {
          include: { plan: true },
        },
      },
    });

    if (!user) return fallbackFree;

    // If user has an active subscription in database
    if (
      user.subscription &&
      user.subscription.status === "ACTIVE" &&
      user.subscription.currentPeriodEnd > new Date()
    ) {
      const p = user.subscription.plan;
      return {
        planSlug: p.slug,
        planName: p.name,
        dailyDownloadsLimit: p.dailyDownloadsLimit,
        batchUrlsLimit: p.batchUrlsLimit,
        maxConcurrentJobs: p.maxConcurrentJobs,
        canUseChannelExplorer: p.canUseChannelExplorer,
        canUsePlaylistExplorer: p.canUsePlaylistExplorer,
        canSaveCollections: p.canSaveCollections,
        priorityQueue: p.priorityQueue,
        historyRetentionDays: p.historyRetentionDays,
      };
    }

    // Otherwise check if a plan record exists matching user.planSlug
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { slug: user.planSlug || "free" },
    });

    if (plan) {
      return {
        planSlug: plan.slug,
        planName: plan.name,
        dailyDownloadsLimit: plan.dailyDownloadsLimit,
        batchUrlsLimit: plan.batchUrlsLimit,
        maxConcurrentJobs: plan.maxConcurrentJobs,
        canUseChannelExplorer: plan.canUseChannelExplorer,
        canUsePlaylistExplorer: plan.canUsePlaylistExplorer,
        canSaveCollections: plan.canSaveCollections,
        priorityQueue: plan.priorityQueue,
        historyRetentionDays: plan.historyRetentionDays,
      };
    }

    return fallbackFree;
  }

  /**
   * Enforces that the user has not exceeded their daily download limit.
   */
  public static async assertCanDownload(userId?: string | null): Promise<void> {
    const plan = await this.getUserPlan(userId);

    // Count downloads today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const downloadsToday = await prisma.downloadHistory.count({
      where: {
        userId: userId || "guest",
        createdAt: { gte: startOfDay },
      },
    });

    if (downloadsToday >= plan.dailyDownloadsLimit) {
      if (userId) {
        await SecurityLogger.log({
          userId,
          eventType: "ENTITLEMENT_DENIED",
          severity: "LOW",
          details: { reason: "Daily download quota exceeded", downloadsToday, limit: plan.dailyDownloadsLimit },
        });
      }
      throw new Error(
        `Daily download limit reached (${plan.dailyDownloadsLimit} downloads/day for ${plan.planName} plan). Upgrade to Pro or Studio for higher allowances.`
      );
    }
  }

  /**
   * Enforces batch size limits based on plan entitlement.
   */
  public static async assertCanBatch(count: number, userId?: string | null): Promise<void> {
    const plan = await this.getUserPlan(userId);

    if (count > plan.batchUrlsLimit) {
      if (userId) {
        await SecurityLogger.log({
          userId,
          eventType: "ENTITLEMENT_DENIED",
          severity: "LOW",
          details: { reason: "Batch URL limit exceeded", requested: count, limit: plan.batchUrlsLimit },
        });
      }
      throw new Error(
        `Your ${plan.planName} plan allows up to ${plan.batchUrlsLimit} URLs in a single batch. You entered ${count}. Please upgrade your plan to process more.`
      );
    }
  }

  /**
   * Enforces Channel Explorer feature access.
   */
  public static async assertCanUseChannelExplorer(userId?: string | null): Promise<void> {
    const plan = await this.getUserPlan(userId);

    if (!plan.canUseChannelExplorer) {
      if (userId) {
        await SecurityLogger.log({
          userId,
          eventType: "ENTITLEMENT_DENIED",
          severity: "LOW",
          details: { feature: "CHANNEL_EXPLORER", plan: plan.planSlug },
        });
      }
      throw new Error("Channel Explorer is a premium feature available on Pro and Studio plans.");
    }
  }

  /**
   * Enforces Playlist Explorer feature access.
   */
  public static async assertCanUsePlaylistExplorer(userId?: string | null): Promise<void> {
    const plan = await this.getUserPlan(userId);

    if (!plan.canUsePlaylistExplorer) {
      if (userId) {
        await SecurityLogger.log({
          userId,
          eventType: "ENTITLEMENT_DENIED",
          severity: "LOW",
          details: { feature: "PLAYLIST_EXPLORER", plan: plan.planSlug },
        });
      }
      throw new Error("Playlist Explorer is a premium feature available on Pro and Studio plans.");
    }
  }
}
