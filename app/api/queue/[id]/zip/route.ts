import { prisma } from "@/lib/database/prisma";
import archiver from "archiver";
import fs from "fs";
import path from "path";
import { PassThrough } from "stream";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const queue = await prisma.batchJob.findUnique({
      where: { id: params.id },
      include: {
        jobs: {
          where: { status: "COMPLETED", outputFilePath: { not: null } },
        },
      },
    });

    if (!queue || queue.jobs.length === 0) {
      return new Response("No completed files available in this queue session.", { status: 404 });
    }

    const archive = archiver("zip", { zlib: { level: 6 } });
    const passThrough = new PassThrough();

    archive.pipe(passThrough);

    for (let i = 0; i < queue.jobs.length; i++) {
      const job = queue.jobs[i];
      if (job.outputFilePath && fs.existsSync(job.outputFilePath)) {
        const ext = path.extname(job.outputFilePath) || ".mp4";
        const entryName = `videoflow_${i + 1}_${job.id.slice(0, 6)}${ext}`;
        archive.file(job.outputFilePath, { name: entryName });
      }
    }

    archive.finalize();

    const webStream = new ReadableStream({
      start(controller) {
        passThrough.on("data", (chunk) => controller.enqueue(chunk));
        passThrough.on("end", () => controller.close());
        passThrough.on("error", (err) => controller.error(err));
      },
    });

    const zipName = `videoflow_queue_${queue.id.slice(0, 8)}.zip`;

    return new Response(webStream, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${zipName}"`,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Zip archive generation failed";
    return new Response(msg, { status: 500 });
  }
}
