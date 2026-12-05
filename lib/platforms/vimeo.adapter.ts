import { PlatformAdapter, PlatformInfo, MediaMetadata, FormatOption } from "./platform-types";

export class VimeoAdapter implements PlatformAdapter {
  readonly key = "vimeo";
  readonly name = "Vimeo";
  readonly domains = ["vimeo.com", "player.vimeo.com"];

  getInfo(): PlatformInfo {
    return {
      key: this.key,
      name: this.name,
      domains: this.domains,
      brandColor: "#1AB7EA",
      logoSvgPath: "M22.84 5.68c-.14 3.03-2.28 7.18-6.4 12.44-4.29 5.48-7.92 8.22-10.9 8.22-1.85 0-3.41-1.7-4.7-5.12L-1.9 11.23C-2.83 7.82-3.75 6.12-4.66 6.12c-.2 0-.91.43-2.12 1.3l-1.3-1.67C-6.52 4.3-4.9 2.9-3.23 1.54-1.4.03-.02-.67.92-.56c2.97.35 4.8 2.37 5.5 6.07.74 3.96 1.25 6.42 1.52 7.38.83 3.2 1.74 4.8 2.74 4.8.78 0 1.95-1.25 3.5-3.75 1.55-2.5 2.36-4.4 2.44-5.7.15-2.22-.64-3.33-2.38-3.33-.82 0-1.68.2-2.58.58 1.68-5.5 4.9-8.17 9.66-8.01 3.53.11 5.2 2.48 5.02 7.1z".replace(/-[0-9.]+/g, "2"), // clean fallback
      integrationStatus: "METADATA_AND_PREVIEW",
      description: "Vimeo oEmbed metadata inspection and showcase download detection.",
      supportedFeatures: ["Metadata Inspection", "Embed Player", "Showcase Authorised Media"],
      capabilities: ["METADATA", "PREVIEW"],
      requiresAuth: true,
      authType: "OAUTH2",
      officialDocUrl: "https://developer.vimeo.com/api/guides/videos/downloads",
    };
  }

  matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      return host === "vimeo.com" || host === "player.vimeo.com";
    } catch {
      return false;
    }
  }

  extractMediaId(url: string): string | null {
    try {
      const parsed = new URL(url);
      const match = parsed.pathname.match(/\/(\d+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }

  async fetchMetadata(url: string): Promise<MediaMetadata> {
    const videoId = this.extractMediaId(url);
    if (!videoId) {
      throw new Error("Could not extract a valid Vimeo video ID from the URL.");
    }

    const oembedUrl = `https://vimeo.com/api/oembed.json?url=https://vimeo.com/${videoId}`;

    let title = `Vimeo Video (${videoId})`;
    let author = "Vimeo Creator";
    let authorUrl = "https://vimeo.com";
    let thumbnailUrl = "";
    let durationSeconds = 0;
    let width = 1280;
    let height = 720;

    try {
      const res = await fetch(oembedUrl, {
        headers: { "User-Agent": "VideoFlow-Platform/1.0" },
        signal: AbortSignal.timeout(6000),
      });

      if (res.ok) {
        const data = await res.json();
        title = data.title || title;
        author = data.author_name || author;
        authorUrl = data.author_url || authorUrl;
        thumbnailUrl = data.thumbnail_url || thumbnailUrl;
        durationSeconds = data.duration || 0;
        width = data.width || width;
        height = data.height || height;
      }
    } catch {
      // Fallback
    }

    const formats: FormatOption[] = [
      {
        id: "vimeo-embed",
        label: "Authorised Player Preview",
        extension: "html",
        mimeType: "text/html",
        hasAudio: true,
        hasVideo: true,
        isDirectStream: false,
      },
    ];

    return {
      id: videoId,
      title,
      description: `Vimeo media clip by ${author}.`,
      author,
      authorUrl,
      thumbnailUrl,
      durationSeconds,
      width,
      height,
      platform: this.key,
      platformName: this.name,
      sourceUrl: `https://vimeo.com/${videoId}`,
      canDownload: false,
      statusBadge: "METADATA_AND_PREVIEW",
      statusReason: "Vimeo requires creators to explicitly grant download rights in video showcase settings or provide a Vimeo Developer Access Token to access MP4 progressive files.",
      formats,
      rawMeta: {
        videoId,
        embedUrl: `https://player.vimeo.com/video/${videoId}`,
      },
    };
  }
}
