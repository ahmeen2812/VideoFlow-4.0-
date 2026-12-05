import { spawn } from "child_process";
import { UnifiedMediaDetails, PlatformKey } from "../downloader/downloader-types";
import { FormatResolver, RawStreamFormat } from "../downloader/format-resolver";

export class ExternalExtractionProvider {
  public static async extract(url: string, platform: PlatformKey): Promise<UnifiedMediaDetails | null> {
    return new Promise((resolve) => {
      const args = [
        "-m",
        "yt_dlp",
        "--dump-single-json",
        "--no-warnings",
        "--no-check-certificates",
        "--skip-download",
        url,
      ];

      const child = spawn("python", args, {
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";

      const timeout = setTimeout(() => {
        try {
          child.kill("SIGKILL");
        } catch {
          // Ignore
        }
        resolve(null);
      }, 25000);

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });

      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      child.on("close", (code) => {
        clearTimeout(timeout);
        if (code !== 0 || !stdout.trim()) {
          return resolve(null);
        }

        try {
          const data = JSON.parse(stdout);
          const rawFormats: RawStreamFormat[] = data.formats || [];
          const qualities = FormatResolver.resolveQualities(rawFormats);

          const durationSeconds = data.duration || 0;
          const author = data.uploader || data.channel || data.creator || "Media Creator";
          const title = data.title || "Video Download";
          const thumbnailUrl = data.thumbnail || data.thumbnails?.[0]?.url || "";

          // Check if playlist
          const isPlaylist = Array.isArray(data.entries) && data.entries.length > 0;

          const details: UnifiedMediaDetails = {
            id: data.id || "media_item",
            title,
            description: data.description ? data.description.slice(0, 300) : undefined,
            thumbnailUrl,
            author,
            authorUrl: data.uploader_url || data.channel_url,
            durationSeconds,
            uploadDate: data.upload_date,
            views: data.view_count,
            likes: data.like_count,
            commentsCount: data.comment_count,
            category: Array.isArray(data.categories) ? data.categories[0] : undefined,
            platform,
            platformName: platform.toUpperCase(),
            sourceUrl: url,
            canDownload: qualities.length > 0,
            isPlaylist,
            qualities,
            statusNotice:
              qualities.length > 0
                ? "Verified high-quality video streams resolved and ready for download."
                : "Source streams are restricted or protected by platform policies.",
          };

          resolve(details);
        } catch {
          resolve(null);
        }
      });

      child.on("error", () => {
        clearTimeout(timeout);
        resolve(null);
      });
    });
  }
}
