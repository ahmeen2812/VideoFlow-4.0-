import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const queue = await prisma.batchJob.findUnique({
      where: { id: params.id },
      include: {
        jobs: {
          select: {
            id: true,
            url: true,
            platform: true,
            status: true,
            progress: true,
            metadataJson: true,
            outputFileName: true,
            outputFileSize: true,
            errorMessage: true,
            createdAt: true,
          },
        },
      },
    });

    if (!queue) {
      return NextResponse.json({ error: "Queue session not found." }, { status: 404 });
    }

    const completed = queue.jobs.filter((j) => j.status === "COMPLETED" || j.status === "READY").length;
    const failed = queue.jobs.filter((j) => j.status === "FAILED").length;
    const isFinished = completed + failed === queue.jobs.length;

    return NextResponse.json({
      id: queue.id,
      name: queue.name,
      status: isFinished ? "COMPLETED" : "PROCESSING",
      totalItems: queue.jobs.length,
      completedItems: completed,
      failedItems: failed,
      items: queue.jobs.map((j) => {
        let meta: any = null;
        if (j.metadataJson) {
          try {
            meta = JSON.parse(j.metadataJson);
          } catch {}
        }
        return {
          id: j.id,
          url: j.url,
          platform: j.platform,
          status: j.status,
          progress: j.progress,
          title: meta?.title || "Video Media",
          thumbnailUrl: meta?.thumbnailUrl || "",
          durationSeconds: meta?.durationSeconds || 0,
          qualities: meta?.qualities || [],
          outputFileName: j.outputFileName,
          outputFileSize: j.outputFileSize ? j.outputFileSize.toString() : null,
          errorMessage: j.errorMessage,
          downloadUrl: j.outputFileName
            ? `/api/download/${j.id}`
            : meta?.qualities?.[0]?.downloadUrl
            ? `/api/download/stream?videoUrl=${encodeURIComponent(meta.qualities[0].downloadUrl)}&filename=${encodeURIComponent((meta.title || "video").replace(/[^a-zA-Z0-9_-]/g, "_") + ".mp4")}`
            : null,
        };
      }),
      zipDownloadUrl: completed > 0 ? `/api/queue/${queue.id}/zip` : null,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load queue.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
