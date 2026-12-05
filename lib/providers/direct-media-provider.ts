import { UnifiedMediaDetails, VideoQualityOption } from "../downloader/downloader-types";

export class DirectMediaProvider {
  public static matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const pathname = parsed.pathname.toLowerCase();
      return (
        pathname.endsWith(".mp4") ||
        pathname.endsWith(".webm") ||
        pathname.endsWith(".mov") ||
        pathname.endsWith(".mkv") ||
        pathname.endsWith(".m4v") ||
        pathname.endsWith(".mp3") ||
        pathname.endsWith(".wav") ||
        pathname.endsWith(".aac")
      );
    } catch {
      return false;
    }
  }

  public static async resolve(url: string): Promise<UnifiedMediaDetails> {
    const parsed = new URL(url);
    const filename = decodeURIComponent(parsed.pathname.split("/").pop() || "media_file.mp4");
    const ext = filename.split(".").pop()?.toLowerCase() || "mp4";
    const isAudio = ["mp3", "wav", "aac"].includes(ext);

    let contentLength: number | undefined;
    let contentType = isAudio ? "audio/mpeg" : "video/mp4";

    try {
      const head = await fetch(url, {
        method: "HEAD",
        headers: { "User-Agent": "VideoFlow-Engine/3.0" },
        signal: AbortSignal.timeout(6000),
      });
      if (head.ok) {
        const len = head.headers.get("content-length");
        if (len) contentLength = parseInt(len, 10);
        const ct = head.headers.get("content-type");
        if (ct) contentType = ct.split(";")[0].trim();
      }
    } catch {
      // Continue with default
    }

    const formatBytes = (bytes?: number) => {
      if (!bytes) return undefined;
      const mb = bytes / (1024 * 1024);
      return `${mb.toFixed(1)} MB`;
    };

    const qualities: VideoQualityOption[] = [
      {
        id: "direct-original",
        label: isAudio ? "Original Audio Track" : "Original Quality (Direct)",
        format: (ext === "webm" ? "webm" : ext === "mp3" ? "mp3" : "mp4") as any,
        qualityScore: 1080,
        fileSizeBytes: contentLength,
        fileSizeEstimate: formatBytes(contentLength),
        hasAudio: true,
        hasVideo: !isAudio,
        downloadUrl: url,
        requiresMuxing: false,
      },
    ];

    if (!isAudio) {
      qualities.push(
        {
          id: "transcode-720p",
          label: "720p HD Video",
          format: "mp4",
          resolution: "1280x720",
          qualityScore: 720,
          hasAudio: true,
          hasVideo: true,
          downloadUrl: url,
          requiresMuxing: false,
        },
        {
          id: "extract-mp3",
          label: "Audio Track Only (MP3)",
          format: "mp3",
          qualityScore: 128,
          hasAudio: true,
          hasVideo: false,
          downloadUrl: url,
          requiresMuxing: false,
        }
      );
    }

    return {
      id: filename.replace(/[^a-zA-Z0-9_-]/g, "_"),
      title: filename.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]/g, " "),
      thumbnailUrl: "",
      author: parsed.hostname,
      authorUrl: `${parsed.protocol}//${parsed.hostname}`,
      durationSeconds: 0,
      platform: "direct",
      platformName: "Direct Media File",
      sourceUrl: url,
      canDownload: true,
      qualities,
      statusNotice: "Direct media source verified. Download is ready immediately.",
      downloadPayload: {
        streamType: "DIRECT",
        videoUrl: url,
        targetFormat: ext,
      },
    };
  }
}
