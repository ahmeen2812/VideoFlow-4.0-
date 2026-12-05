import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export async function GET() {
  try {
    const user = await AuthService.requireUser();

    const [completedJobsCount, activeJobsCount, totalFilesCount, mediaFiles] = await Promise.all([
      prisma.downloadJob.count({
        where: { userId: user.id, status: "COMPLETED" },
      }),
      prisma.downloadJob.count({
        where: {
          userId: user.id,
          status: { in: ["WAITING", "PROCESSING", "PREPARING", "RETRIEVING"] },
        },
      }),
      prisma.mediaFile.count({
        where: { userId: user.id },
      }),
      prisma.mediaFile.findMany({
        where: { userId: user.id },
        select: { sizeBytes: true },
      }),
    ]);

    const storageBytes = mediaFiles.reduce((acc, curr) => acc + Number(curr.sizeBytes), 0);

    return NextResponse.json({
      completedJobs: completedJobsCount,
      activeJobs: activeJobsCount,
      totalFiles: totalFilesCount,
      storageBytes,
      dailyLimit: user.dailyJobsLimit,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unauthorized";
    return NextResponse.json({ error: msg }, { status: 401 });
  }
}
