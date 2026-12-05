import { DownloadDelivery } from "@/lib/downloader/download-delivery";
import { validateSafeUrl } from "@/lib/security/ssrf";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const videoUrl = searchParams.get("videoUrl") || undefined;
    const audioUrl = searchParams.get("audioUrl") || undefined;
    const filename = searchParams.get("filename") || "video_download.mp4";
    const format = searchParams.get("format") || "mp4";
    const sourceUrl = searchParams.get("sourceUrl") || "";
    const platform = searchParams.get("platform") || "universal";
    const userAgent = searchParams.get("ua") || undefined;
    const referer = searchParams.get("ref") || undefined;

    if (!videoUrl && !audioUrl) {
      return new Response("Missing media stream parameters.", { status: 400 });
    }

    // SSRF Check on remote media stream URLs
    if (videoUrl) {
      const vCheck = await validateSafeUrl(videoUrl);
      if (!vCheck.isValid) {
        return new Response("Invalid video stream URL.", { status: 403 });
      }
    }

    if (audioUrl) {
      const aCheck = await validateSafeUrl(audioUrl);
      if (!aCheck.isValid) {
        return new Response("Invalid audio stream URL.", { status: 403 });
      }
    }

    // Record download in database history if user is logged in
    try {
      const user = await AuthService.getCurrentUser();
      if (user) {
        await prisma.downloadHistory.create({
          data: {
            userId: user.id,
            title: filename.replace(/\.[^/.]+$/, ""),
            platform,
            format,
            sourceUrl: sourceUrl || videoUrl || "",
            status: "COMPLETED",
          },
        });
      }
    } catch {
      // Don't interrupt download if history recording fails
    }

    const rangeHeader = req.headers.get("range");

    return await DownloadDelivery.createStreamResponse({
      videoUrl,
      audioUrl,
      filename,
      format,
      rangeHeader,
      signal: req.signal,
      userAgent,
      referer,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Download stream failure";
    return new Response(msg, { status: 500 });
  }
}
