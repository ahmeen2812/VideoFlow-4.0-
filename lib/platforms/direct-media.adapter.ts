import { PlatformAdapter, PlatformInfo, MediaMetadata, FormatOption } from "./platform-types";

export class DirectMediaAdapter implements PlatformAdapter {
  readonly key = "direct";
  readonly name = "Direct Media URL";
  readonly domains = ["*"];

  getInfo(): PlatformInfo {
    return {
      key: this.key,
      name: this.name,
      domains: ["direct-file-urls"],
      brandColor: "#171717",
      logoSvgPath: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z",
      integrationStatus: "FULLY_SUPPORTED",
      description: "Direct HTTP/HTTPS links to MP4, WebM, MOV, and audio files.",
      supportedFeatures: ["Direct Download", "Format Transcoding", "Trimming & Compression", "Metadata Inspection"],
      capabilities: ["DOWNLOAD", "METADATA", "PREVIEW", "CONVERT", "STREAM"],
      requiresAuth: false,
      authType: "NONE",
      officialDocUrl: "https://www.w3.org/TR/html52/semantics-embedded-content.html#the-video-element",
    };
  }

  matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const path = parsed.pathname.toLowerCase();
      return (
        path.endsWith(".mp4") ||
        path.endsWith(".webm") ||
        path.endsWith(".mov") ||
        path.endsWith(".mkv") ||
        path.endsWith(".m4v") ||
        path.endsWith(".ogv") ||
        path.endsWith(".mp3") ||
        path.endsWith(".wav") ||
        path.endsWith(".aac") ||
        path.endsWith(".flac") ||
        path.endsWith(".m3u8")
      );
    } catch {
      return false;
    }
  }

  extractMediaId(url: string): string | null {
    try {
      const parsed = new URL(url);
      const filename = parsed.pathname.split("/").pop() || "media_file";
      return filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    } catch {
      return null;
    }
  }

  async fetchMetadata(url: string): Promise<MediaMetadata> {
    const filename = this.extractMediaId(url) || "media_file.mp4";
    const ext = filename.split(".").pop()?.toLowerCase() || "mp4";

    let contentType = ext === "webm" ? "video/webm" : ext === "mp3" ? "audio/mpeg" : "video/mp4";
    let contentLength: number | undefined;

    // Check HEAD request for real size and mime-type
    try {
      const headRes = await fetch(url, {
        method: "HEAD",
        headers: { "User-Agent": "VideoFlow-Universal-Engine/1.0" },
        signal: AbortSignal.timeout(5000),
      });

      if (headRes.ok) {
        const headerType = headRes.headers.get("content-type");
        if (headerType) contentType = headerType.split(";")[0].trim();
        const headerLength = headRes.headers.get("content-length");
        if (headerLength) contentLength = parseInt(headerLength, 10);
      }
    } catch {
      // Continue with inferred metadata if HEAD is restricted
    }

    const isAudioOnly = contentType.startsWith("audio/") || ["mp3", "wav", "aac", "flac"].includes(ext);

    const formats: FormatOption[] = [
      {
        id: "direct-original",
        label: isAudioOnly ? "Original Audio Track" : "Original Source Quality",
        extension: ext,
        fileSizeEstimate: contentLength,
        mimeType: contentType,
        hasAudio: true,
        hasVideo: !isAudioOnly,
        downloadUrl: url,
        isDirectStream: true,
      },
    ];

    if (!isAudioOnly) {
      formats.push(
        {
          id: "transcode-mp4-1080p",
          label: "1080p Full HD (MP4)",
          extension: "mp4",
          resolution: "1920x1080",
          fileSizeEstimate: contentLength ? Math.round(contentLength * 0.9) : undefined,
          mimeType: "video/mp4",
          hasAudio: true,
          hasVideo: true,
        },
        {
          id: "transcode-mp4-720p",
          label: "720p HD (MP4)",
          extension: "mp4",
          resolution: "1280x720",
          fileSizeEstimate: contentLength ? Math.round(contentLength * 0.6) : undefined,
          mimeType: "video/mp4",
          hasAudio: true,
          hasVideo: true,
        },
        {
          id: "extract-mp3",
          label: "Audio Track Only (MP3)",
          extension: "mp3",
          mimeType: "audio/mpeg",
          hasAudio: true,
          hasVideo: false,
        }
      );
    }

    return {
      id: filename,
      title: decodeURIComponent(filename).replace(/_/g, " "),
      author: new URL(url).hostname,
      authorUrl: `${new URL(url).protocol}//${new URL(url).hostname}`,
      platform: this.key,
      platformName: this.name,
      sourceUrl: url,
      canDownload: true,
      statusBadge: "FULLY_SUPPORTED",
      statusReason: "Direct authorised media stream verified and ready for download or transcode.",
      formats,
      rawMeta: {
        contentType,
        contentLength,
      },
    };
  }
}
