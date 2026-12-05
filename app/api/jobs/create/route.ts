import { NextResponse } from "next/server";
import { JobQueueService } from "@/lib/processing/job-queue";
import { AuthService } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";

export async function POST(req: Request) {
  try {
    const { url, selectedFormatId, guestId } = await req.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required." }, { status: 400 });
    }

    const user = await AuthService.getCurrentUser();

    // Check rate limit
    if (!user) {
      const guestCount = await prisma.downloadJob.count({
        where: {
          guestId: guestId || "anonymous",
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      });
      if (guestCount >= 5) {
        return NextResponse.json(
          { error: "Guest limit reached (5 downloads/day). Please create a free account to continue." },
          { status: 429 }
        );
      }
    }

    const jobId = await JobQueueService.createDownloadJob({
      url,
      userId: user?.id,
      guestId: !user ? guestId || "anonymous" : undefined,
      selectedFormatId,
    });

    return NextResponse.json({
      success: true,
      jobId,
      status: "WAITING",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to initiate download job.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
