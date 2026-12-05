import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding VideoFlow 4.0 database...");

  // 1. Seed Subscription Plans (Configurable in DB)
  const plans = [
    {
      name: "Free",
      slug: "free",
      description: "Essential media downloading for casual viewers and single links.",
      priceMonthly: 0,
      priceYearly: 0,
      currency: "USD",
      dailyDownloadsLimit: 10,
      batchUrlsLimit: 1,
      maxConcurrentJobs: 1,
      canUseChannelExplorer: false,
      canUsePlaylistExplorer: false,
      canSaveCollections: false,
      priorityQueue: false,
      adFree: false,
      historyRetentionDays: 7,
      isActive: true,
    },
    {
      name: "Pro",
      slug: "pro",
      description: "Supercharged workflow for power users, creators, and media researchers.",
      priceMonthly: 999, // $9.99
      priceYearly: 9900, // $99.00 (2 months free)
      currency: "USD",
      dailyDownloadsLimit: 100,
      batchUrlsLimit: 15,
      maxConcurrentJobs: 5,
      canUseChannelExplorer: true,
      canUsePlaylistExplorer: true,
      canSaveCollections: true,
      priorityQueue: true,
      adFree: true,
      historyRetentionDays: 30,
      isActive: true,
    },
    {
      name: "Studio",
      slug: "studio",
      description: "Uncapped performance, bulk channels, priority workers, and enterprise bandwidth.",
      priceMonthly: 2499, // $24.99
      priceYearly: 24900, // $249.00
      currency: "USD",
      dailyDownloadsLimit: 500,
      batchUrlsLimit: 50,
      maxConcurrentJobs: 10,
      canUseChannelExplorer: true,
      canUsePlaylistExplorer: true,
      canSaveCollections: true,
      priorityQueue: true,
      adFree: true,
      historyRetentionDays: 90,
      isActive: true,
    },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { slug: plan.slug },
      update: {
        name: plan.name,
        description: plan.description,
        priceMonthly: plan.priceMonthly,
        priceYearly: plan.priceYearly,
        currency: plan.currency,
        dailyDownloadsLimit: plan.dailyDownloadsLimit,
        batchUrlsLimit: plan.batchUrlsLimit,
        maxConcurrentJobs: plan.maxConcurrentJobs,
        canUseChannelExplorer: plan.canUseChannelExplorer,
        canUsePlaylistExplorer: plan.canUsePlaylistExplorer,
        canSaveCollections: plan.canSaveCollections,
        priorityQueue: plan.priorityQueue,
        adFree: plan.adFree,
        historyRetentionDays: plan.historyRetentionDays,
        isActive: plan.isActive,
      },
      create: plan,
    });
  }
  console.log(`Seeded ${plans.length} subscription plans.`);

  const studioPlan = await prisma.subscriptionPlan.findUnique({ where: { slug: "studio" } });
  const proPlan = await prisma.subscriptionPlan.findUnique({ where: { slug: "pro" } });
  const freePlan = await prisma.subscriptionPlan.findUnique({ where: { slug: "free" } });

  // 2. Create Default Admin User
  const adminPasswordHash = await bcrypt.hash("AdminPassword123!", 10);
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@videoflow.io" },
    update: {
      role: "ADMIN",
      planSlug: "studio",
    },
    create: {
      email: "admin@videoflow.io",
      name: "Platform Administrator",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      planSlug: "studio",
      dailyJobsLimit: 500,
    },
  });

  if (studioPlan) {
    await prisma.userSubscription.upsert({
      where: { userId: adminUser.id },
      update: {
        planId: studioPlan.id,
        status: "ACTIVE",
      },
      create: {
        userId: adminUser.id,
        planId: studioPlan.id,
        status: "ACTIVE",
        billingInterval: "year",
        paymentProvider: "MANUAL",
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log("Admin user seeded:", adminUser.email);

  // 3. Create Demo Creator User
  const demoPasswordHash = await bcrypt.hash("UserPassword123!", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "creator@videoflow.io" },
    update: {
      planSlug: "pro",
    },
    create: {
      email: "creator@videoflow.io",
      name: "Video Creator",
      passwordHash: demoPasswordHash,
      role: "USER",
      planSlug: "pro",
      dailyJobsLimit: 100,
    },
  });

  if (proPlan) {
    await prisma.userSubscription.upsert({
      where: { userId: demoUser.id },
      update: {
        planId: proPlan.id,
        status: "ACTIVE",
      },
      create: {
        userId: demoUser.id,
        planId: proPlan.id,
        status: "ACTIVE",
        billingInterval: "month",
        paymentProvider: "MANUAL",
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log("Demo creator user seeded:", demoUser.email);

  // 4. Platform Integrations
  const platforms = [
    {
      platformKey: "direct",
      name: "Direct Media Files (MP4/WebM/MOV)",
      isEnabled: true,
      authType: "NONE",
      status: "ACTIVE",
      capabilities: JSON.stringify(["DOWNLOAD", "METADATA", "PREVIEW", "CONVERT", "STREAM"]),
    },
    {
      platformKey: "youtube",
      name: "YouTube",
      isEnabled: true,
      authType: "OAUTH2",
      status: "ACTIVE",
      capabilities: JSON.stringify(["METADATA", "PREVIEW", "DOWNLOAD", "CHANNEL", "PLAYLIST"]),
    },
    {
      platformKey: "vimeo",
      name: "Vimeo",
      isEnabled: true,
      authType: "OAUTH2",
      status: "ACTIVE",
      capabilities: JSON.stringify(["METADATA", "PREVIEW", "DOWNLOAD"]),
    },
    {
      platformKey: "reddit",
      name: "Reddit",
      isEnabled: true,
      authType: "NONE",
      status: "ACTIVE",
      capabilities: JSON.stringify(["DOWNLOAD", "METADATA", "PREVIEW", "CONVERT", "STREAM"]),
    },
    {
      platformKey: "tiktok",
      name: "TikTok",
      isEnabled: true,
      authType: "OAUTH2",
      status: "ACTIVE",
      capabilities: JSON.stringify(["METADATA", "PREVIEW", "DOWNLOAD"]),
    },
    {
      platformKey: "instagram",
      name: "Instagram",
      isEnabled: true,
      authType: "OAUTH2",
      status: "ACTIVE",
      capabilities: JSON.stringify(["METADATA", "PREVIEW", "DOWNLOAD"]),
    },
    {
      platformKey: "facebook",
      name: "Facebook",
      isEnabled: true,
      authType: "OAUTH2",
      status: "ACTIVE",
      capabilities: JSON.stringify(["METADATA", "PREVIEW", "DOWNLOAD"]),
    },
    {
      platformKey: "twitter",
      name: "X (Twitter)",
      isEnabled: true,
      authType: "API_KEY",
      status: "ACTIVE",
      capabilities: JSON.stringify(["METADATA", "PREVIEW", "DOWNLOAD"]),
    },
    {
      platformKey: "dailymotion",
      name: "Dailymotion",
      isEnabled: true,
      authType: "NONE",
      status: "ACTIVE",
      capabilities: JSON.stringify(["DOWNLOAD", "METADATA", "PREVIEW", "CONVERT", "STREAM"]),
    },
    {
      platformKey: "pinterest",
      name: "Pinterest",
      isEnabled: true,
      authType: "API_KEY",
      status: "ACTIVE",
      capabilities: JSON.stringify(["METADATA", "PREVIEW", "DOWNLOAD"]),
    },
  ];

  for (const plat of platforms) {
    await prisma.platformIntegration.upsert({
      where: { platformKey: plat.platformKey },
      update: {
        isEnabled: plat.isEnabled,
        capabilities: plat.capabilities,
      },
      create: plat,
    });
  }
  console.log(`Seeded ${platforms.length} platform integrations.`);

  // 5. System Settings
  const settings = [
    { key: "MAX_UPLOAD_SIZE_MB", value: "500", description: "Maximum allowed upload size in megabytes" },
    { key: "MAX_PROCESSING_DURATION_SEC", value: "600", description: "Maximum processing timeout in seconds" },
    { key: "TEMP_FILE_TTL_MINUTES", value: "60", description: "Temporary media retention time in minutes" },
    { key: "CONCURRENT_JOBS_LIMIT", value: "5", description: "Maximum concurrent active processing jobs" },
    { key: "GUEST_DAILY_LIMIT", value: "5", description: "Daily job limit for non-authenticated guests" },
    { key: "USER_DAILY_LIMIT", value: "50", description: "Daily job limit for registered users" },
  ];

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, description: s.description },
      create: s,
    });
  }
  console.log(`Seeded ${settings.length} system settings.`);

  console.log("Seeding finished successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
