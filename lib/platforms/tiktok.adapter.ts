import { PlatformAdapter, PlatformInfo, MediaMetadata, FormatOption } from "./platform-types";

export class TikTokAdapter implements PlatformAdapter {
  readonly key = "tiktok";
  readonly name = "TikTok";
  readonly domains = ["tiktok.com", "www.tiktok.com", "vm.tiktok.com", "m.tiktok.com"];

  getInfo(): PlatformInfo {
    return {
      key: this.key,
      name: this.name,
      domains: this.domains,
      brandColor: "#000000",
      logoSvgPath: "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
      integrationStatus: "METADATA_AND_PREVIEW",
      description: "TikTok official oEmbed metadata, creator profile info, and embed preview.",
      supportedFeatures: ["Official Metadata", "Creator Profile Link", "Embed Preview", "Display API Integration"],
      capabilities: ["METADATA", "PREVIEW"],
      requiresAuth: true,
      authType: "OAUTH2",
      officialDocUrl: "https://developers.tiktok.com/doc/embed-videos",
    };
  }

  matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      return host === "tiktok.com" || host === "vm.tiktok.com" || host === "m.tiktok.com";
    } catch {
      return false;
    }
  }

  extractMediaId(url: string): string | null {
    try {
      const parsed = new URL(url);
      const match = parsed.pathname.match(/\/video\/(\d+)/);
      if (match) return match[1];
      if (parsed.hostname.includes("vm.tiktok.com")) {
        return parsed.pathname.slice(1) || null;
      }
      return null;
    } catch {
      return null;
    }
  }

  async fetchMetadata(url: string): Promise<MediaMetadata> {
    const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`;

    let title = "TikTok Video";
    let author = "tiktok_creator";
    let authorUrl = "https://www.tiktok.com";
    let thumbnailUrl = "";
    let width = 576;
    let height = 1024;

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
        width = data.width || width;
        height = data.height || height;
      }
    } catch {
      // Fallback
    }

    const formats: FormatOption[] = [
      {
        id: "tiktok-preview",
        label: "Official TikTok Player Embed",
        extension: "html",
        mimeType: "text/html",
        hasAudio: true,
        hasVideo: true,
      },
    ];

    return {
      id: this.extractMediaId(url) || "tiktok_item",
      title,
      description: `TikTok video published by @${author}`,
      author: `@${author}`,
      authorUrl,
      thumbnailUrl,
      width,
      height,
      platform: this.key,
      platformName: this.name,
      sourceUrl: url,
      canDownload: false,
      statusBadge: "METADATA_AND_PREVIEW",
      statusReason: "TikTok platform policy restricts automated download extraction without explicit creator credentials. Connect your TikTok Developer account in platform settings to manage authorised assets.",
      formats,
      rawMeta: {
        oembedUrl,
      },
    };
  }
}
