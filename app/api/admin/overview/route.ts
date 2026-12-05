import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";
import { StorageManager } from "@/lib/storage/storage";

export async function GET() {
  try {
    await AuthService.requireAdmin();

    const [
      totalUsers,
      totalJobs,
      completedJobs,
      failedJobs,
      activeJobs,
      platforms,
      storageStats,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.downloadJob.count(),
      prisma.downloadJob.count({ where: { status: "COMPLETED" } }),
      prisma.downloadJob.count({ where: { status: "FAILED" } }),
      prisma.downloadJob.count({
        where: { status: { in: ["WAITING", "PROCESSING", "PREPARING", "RETRIEVING"] } },
      }),
      prisma.platformIntegration.findMany(),
      StorageManager.getStorageStats(),
    ]);

    return NextResponse.json({
      totalUsers,
      totalJobs,
      completedJobs,
      failedJobs,
      activeJobs,
      platformsCount: platforms.length,
      storageStats,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Access denied";
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
