import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const job = await prisma.downloadJob.findUnique({
      where: { id: params.id },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    return NextResponse.json({
      id: job.id,
      url: job.url,
      platform: job.platform,
      status: job.status,
      progress: job.progress,
      errorMessage: job.errorMessage,
      metadata: job.metadataJson ? JSON.parse(job.metadataJson) : null,
      outputFileName: job.outputFileName,
      outputFileSize: job.outputFileSize ? job.outputFileSize.toString() : null,
      downloadUrl: job.outputFileName ? `/api/download/${job.id}` : null,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch job.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
