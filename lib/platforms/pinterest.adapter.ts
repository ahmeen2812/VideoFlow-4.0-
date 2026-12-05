import { PlatformAdapter, PlatformInfo, MediaMetadata, FormatOption } from "./platform-types";

export class PinterestAdapter implements PlatformAdapter {
  readonly key = "pinterest";
  readonly name = "Pinterest";
  readonly domains = ["pinterest.com", "pin.it", "www.pinterest.com"];

  getInfo(): PlatformInfo {
    return {
      key: this.key,
      name: this.name,
      domains: this.domains,
      brandColor: "#BD081C",
      logoSvgPath: "M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z",
      integrationStatus: "METADATA_AND_PREVIEW",
      description: "Pinterest Pin inspection, creator attribution, and rich pin preview.",
      supportedFeatures: ["Pin Identification", "Rich Media Preview", "Creator Attribution", "Board Details"],
      capabilities: ["METADATA", "PREVIEW"],
      requiresAuth: true,
      authType: "API_KEY",
      officialDocUrl: "https://developers.pinterest.com/docs/api/v5/",
    };
  }

  matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      return host === "pinterest.com" || host === "pin.it";
    } catch {
      return false;
    }
  }

  extractMediaId(url: string): string | null {
    try {
      const parsed = new URL(url);
      const match = parsed.pathname.match(/\/pin\/([0-9a-zA-Z_-]+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }

  async fetchMetadata(url: string): Promise<MediaMetadata> {
    const pinId = this.extractMediaId(url) || "pinterest_pin";
    const oembedUrl = `https://www.pinterest.com/oembed.json?url=${encodeURIComponent(url)}`;

    let title = `Pinterest Pin (${pinId})`;
    let author = "Pinterest Creator";
    let authorUrl = "https://www.pinterest.com";
    let thumbnailUrl = "";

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
        thumbnailUrl = data.thumbnail_url || "";
      }
    } catch {
      // Fallback
    }

    const formats: FormatOption[] = [
      {
        id: "pin-preview",
        label: "Pin Preview & Details",
        extension: "html",
        mimeType: "text/html",
        hasAudio: false,
        hasVideo: true,
      },
    ];

    return {
      id: pinId,
      title,
      description: `Pinterest media pin created by ${author}.`,
      author,
      authorUrl,
      thumbnailUrl,
      platform: this.key,
      platformName: this.name,
      sourceUrl: url,
      canDownload: false,
      statusBadge: "METADATA_AND_PREVIEW",
      statusReason: "Pinterest Developer guidelines restrict automated extraction of pin media assets without Pinterest API v5 client credentials. Configure API credentials in platform settings.",
      formats,
      rawMeta: {
        pinId,
      },
    };
  }
}
