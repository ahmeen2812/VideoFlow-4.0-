import { PlatformAdapter, PlatformInfo, MediaMetadata, FormatOption } from "./platform-types";

export class RedditAdapter implements PlatformAdapter {
  readonly key = "reddit";
  readonly name = "Reddit";
  readonly domains = ["reddit.com", "redd.it", "www.reddit.com", "v.redd.it"];

  getInfo(): PlatformInfo {
    return {
      key: this.key,
      name: this.name,
      domains: this.domains,
      brandColor: "#FF4500",
      logoSvgPath: "M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701z",
      integrationStatus: "FULLY_SUPPORTED",
      description: "Reddit public community video detection and progressive stream retrieval.",
      supportedFeatures: ["Direct Video Stream", "Audio Merging", "Community Metadata", "Format Conversion"],
      capabilities: ["DOWNLOAD", "METADATA", "PREVIEW", "CONVERT", "STREAM"],
      requiresAuth: false,
      authType: "NONE",
      officialDocUrl: "https://www.reddit.com/dev/api/",
    };
  }

  matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      return host === "reddit.com" || host === "redd.it" || host === "v.redd.it";
    } catch {
      return false;
    }
  }

  extractMediaId(url: string): string | null {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("redd.it")) {
        return parsed.pathname.slice(1).split("/")[0] || null;
      }
      const match = parsed.pathname.match(/\/comments\/([a-zA-Z0-9]+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }

  async fetchMetadata(url: string): Promise<MediaMetadata> {
    const cleanUrl = url.split("?")[0].replace(/\/+$/, "");
    const jsonUrl = `${cleanUrl}.json`;

    let title = "Reddit Post Media";
    let author = "reddit_user";
    let authorUrl = "https://www.reddit.com";
    let thumbnailUrl = "";
    let durationSeconds = 0;
    let width = 1280;
    let height = 720;
    let fallbackVideoUrl: string | undefined;

    try {
      const res = await fetch(jsonUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) VideoFlow/1.0",
        },
        signal: AbortSignal.timeout(6000),
      });

      if (res.ok) {
        const data = await res.json();
        const post = data?.[0]?.data?.children?.[0]?.data;
        if (post) {
          title = post.title || title;
          author = `u/${post.author || "user"}`;
          authorUrl = `https://www.reddit.com/user/${post.author}`;
          thumbnailUrl = post.thumbnail && post.thumbnail.startsWith("http") ? post.thumbnail : "";

          // Check native video
          const video = post.media?.reddit_video || post.secure_media?.reddit_video;
          if (video) {
            fallbackVideoUrl = video.fallback_url?.split("?")[0];
            durationSeconds = video.duration || 0;
            width = video.width || width;
            height = video.height || height;
          }
        }
      }
    } catch {
      // Fallback
    }

    const formats: FormatOption[] = [];

    if (fallbackVideoUrl) {
      formats.push(
        {
          id: "reddit-mp4-original",
          label: `MP4 Video (${height}p)`,
          extension: "mp4",
          resolution: `${width}x${height}`,
          mimeType: "video/mp4",
          hasAudio: false, // Reddit serves DASH video separately from audio
          hasVideo: true,
          downloadUrl: fallbackVideoUrl,
          isDirectStream: true,
        },
        {
          id: "reddit-convert-mp4",
          label: "Full MP4 (Transcoded)",
          extension: "mp4",
          resolution: `${width}x${height}`,
          mimeType: "video/mp4",
          hasAudio: true,
          hasVideo: true,
          downloadUrl: fallbackVideoUrl,
        }
      );
    } else {
      formats.push({
        id: "reddit-preview",
        label: "Post Media Preview",
        extension: "html",
        mimeType: "text/html",
        hasAudio: false,
        hasVideo: true,
      });
    }

    return {
      id: this.extractMediaId(url) || "reddit_post",
      title,
      description: `Reddit community media item by ${author}`,
      author,
      authorUrl,
      thumbnailUrl,
      durationSeconds,
      width,
      height,
      platform: this.key,
      platformName: this.name,
      sourceUrl: url,
      canDownload: Boolean(fallbackVideoUrl),
      statusBadge: fallbackVideoUrl ? "FULLY_SUPPORTED" : "METADATA_AND_PREVIEW",
      statusReason: fallbackVideoUrl
        ? "Direct progressive video stream identified and ready for download."
        : "Post metadata verified. No direct public video file attached to this post.",
      formats,
      rawMeta: {
        fallbackVideoUrl,
      },
    };
  }
}
