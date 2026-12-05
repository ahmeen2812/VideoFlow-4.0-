import { prisma } from "@/lib/database/prisma";
import { jobEvents, JobProgressEvent } from "@/lib/processing/job-queue";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const jobId = params.id;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // 1. Send initial state immediately
      try {
        const job = await prisma.downloadJob.findUnique({ where: { id: jobId } });
        if (job) {
          const initialPayload: JobProgressEvent = {
            jobId: job.id,
            status: job.status,
            progress: job.progress,
            metadata: job.metadataJson ? JSON.parse(job.metadataJson) : undefined,
            downloadUrl: job.outputFileName ? `/api/download/${job.id}` : undefined,
            error: job.errorMessage || undefined,
          };
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(initialPayload)}\n\n`));

          if (job.status === "COMPLETED" || job.status === "FAILED") {
            controller.close();
            return;
          }
        }
      } catch {
        // Ignore
      }

      // 2. Subscribe to live progress events
      const eventKey = `job:${jobId}`;

      const listener = (event: JobProgressEvent) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
          if (event.status === "COMPLETED" || event.status === "FAILED") {
            jobEvents.off(eventKey, listener);
            controller.close();
          }
        } catch {
          jobEvents.off(eventKey, listener);
        }
      };

      jobEvents.on(eventKey, listener);

      // Clean up listener if client disconnects
      req.signal.addEventListener("abort", () => {
        jobEvents.off(eventKey, listener);
        try {
          controller.close();
        } catch {
          // Stream already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
