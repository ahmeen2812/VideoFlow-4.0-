import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";
import { JobQueueService } from "@/lib/processing/job-queue";
import { EntitlementsEngine } from "@/lib/billing/entitlements";

export async function POST(req: Request) {
  try {
    const { name, urls } = await req.json();

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json({ error: "Please provide at least one video link." }, { status: 400 });
    }

    const user = await AuthService.getCurrentUser();

    // Verify batch size entitlement server-side
    await EntitlementsEngine.assertCanBatch(urls.length, user?.id);

    const batch = await prisma.batchJob.create({
      data: {
        name: name || `Queue Session (${new Date().toLocaleTimeString()})`,
        userId: user?.id,
        totalItems: urls.length,
        status: "PROCESSING",
      },
    });

    const jobIds: string[] = [];

    for (const rawUrl of urls) {
      const trimmed = String(rawUrl).trim();
      if (!trimmed) continue;

      const job = await prisma.downloadJob.create({
        data: {
          url: trimmed,
          userId: user?.id,
          platform: "universal",
          status: "WAITING",
          progress: 0,
          isBatch: true,
          batchJobId: batch.id,
        },
      });

      jobIds.push(job.id);

      // Trigger background processing
      JobQueueService.processDownloadJob(job.id).catch((err) => {
        console.error(`Queue item ${job.id} failed:`, err);
      });
    }

    return NextResponse.json({
      success: true,
      queueId: batch.id,
      jobIds,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create download queue.";
    const status = msg.includes("plan allows") ? 403 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
