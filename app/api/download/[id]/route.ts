import { prisma } from "@/lib/database/prisma";
import fs from "fs";
import path from "path";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const job = await prisma.downloadJob.findUnique({
      where: { id: params.id },
    });

    if (!job || !job.outputFilePath) {
      return new Response("File not found or processing incomplete.", { status: 404 });
    }

    const resolvedPath = path.resolve(job.outputFilePath);
    if (!fs.existsSync(resolvedPath)) {
      return new Response("Processed file has expired or was removed.", { status: 410 });
    }

    const stat = await fs.promises.stat(resolvedPath);
    const fileSize = stat.size;

    // Sanitize download filename
    let downloadName = "media_download.mp4";
    if (job.metadataJson) {
      try {
        const meta = JSON.parse(job.metadataJson);
        const ext = job.outputFileName ? path.extname(job.outputFileName) : ".mp4";
        const cleanTitle = (meta.title || "video").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 50);
        downloadName = `${cleanTitle}${ext}`;
      } catch {
        // Fallback
      }
    }

    // Determine mime-type
    const ext = path.extname(resolvedPath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      ".mp4": "video/mp4",
      ".webm": "video/webm",
      ".mov": "video/quicktime",
      ".mkv": "video/x-matroska",
      ".mp3": "audio/mpeg",
      ".wav": "audio/wav",
      ".aac": "audio/aac",
      ".jpg": "image/jpeg",
      ".png": "image/png",
    };
    const contentType = mimeTypes[ext] || "application/octet-stream";

    // Handle HTTP Range header for resumable downloads and fast media seeking
    const rangeHeader = req.headers.get("range");

    if (rangeHeader) {
      const parts = rangeHeader.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize || end >= fileSize) {
        return new Response("Range Not Satisfiable", {
          status: 416,
          headers: { "Content-Range": `bytes */${fileSize}` },
        });
      }

      const chunkSize = end - start + 1;
      const fileStream = fs.createReadStream(resolvedPath, { start, end });

      // Convert Node readable stream to Web ReadableStream
      const webStream = new ReadableStream({
        start(controller) {
          fileStream.on("data", (chunk) => controller.enqueue(chunk));
          fileStream.on("end", () => controller.close());
          fileStream.on("error", (err) => controller.error(err));
        },
      });

      return new Response(webStream, {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": chunkSize.toString(),
          "Content-Type": contentType,
          "Content-Disposition": `attachment; filename="${downloadName}"`,
        },
      });
    }

    // Full file download
    const fileStream = fs.createReadStream(resolvedPath);
    const webStream = new ReadableStream({
      start(controller) {
        fileStream.on("data", (chunk) => controller.enqueue(chunk));
        fileStream.on("end", () => controller.close());
        fileStream.on("error", (err) => controller.error(err));
      },
    });

    return new Response(webStream, {
      status: 200,
      headers: {
        "Content-Length": fileSize.toString(),
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "File download failed";
    return new Response(msg, { status: 500 });
  }
}
