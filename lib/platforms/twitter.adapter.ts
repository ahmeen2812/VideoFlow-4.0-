import { PlatformAdapter, PlatformInfo, MediaMetadata, FormatOption } from "./platform-types";

export class TwitterAdapter implements PlatformAdapter {
  readonly key = "twitter";
  readonly name = "X (Twitter)";
  readonly domains = ["twitter.com", "x.com", "mobile.twitter.com"];

  getInfo(): PlatformInfo {
    return {
      key: this.key,
      name: this.name,
      domains: this.domains,
      brandColor: "#000000",
      logoSvgPath: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
      integrationStatus: "METADATA_AND_PREVIEW",
      description: "X (Twitter) tweet metadata, post metrics, and syndication embed inspection.",
      supportedFeatures: ["Tweet Identification", "Author Attribution", "Syndication Embed", "API v2 Ready"],
      capabilities: ["METADATA", "PREVIEW"],
      requiresAuth: true,
      authType: "API_KEY",
      officialDocUrl: "https://developer.x.com/en/docs/x-api",
    };
  }

  matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      return host === "twitter.com" || host === "x.com" || host === "mobile.twitter.com";
    } catch {
      return false;
    }
  }

  extractMediaId(url: string): string | null {
    try {
      const parsed = new URL(url);
      const match = parsed.pathname.match(/\/status\/(\d+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }

  async fetchMetadata(url: string): Promise<MediaMetadata> {
    const tweetId = this.extractMediaId(url);
    if (!tweetId) {
      throw new Error("Could not extract a valid tweet status ID from the URL.");
    }

    const oembedUrl = `https://publish.twitter.com/oembed?url=https://twitter.com/i/status/${tweetId}`;

    let title = `X Post (${tweetId})`;
    let author = "X User";
    let authorUrl = "https://x.com";

    try {
      const res = await fetch(oembedUrl, {
        headers: { "User-Agent": "VideoFlow-Platform/1.0" },
        signal: AbortSignal.timeout(6000),
      });

      if (res.ok) {
        const data = await res.json();
        title = data.html ? data.html.replace(/<[^>]+>/g, "").slice(0, 120) : title;
        author = data.author_name || author;
        authorUrl = data.author_url || authorUrl;
      }
    } catch {
      // Fallback
    }

    const formats: FormatOption[] = [
      {
        id: "x-embed",
        label: "Authorised X Embed Preview",
        extension: "html",
        mimeType: "text/html",
        hasAudio: true,
        hasVideo: true,
      },
    ];

    return {
      id: tweetId,
      title,
      description: `Post media from ${author} on X (Twitter).`,
      author,
      authorUrl,
      platform: this.key,
      platformName: this.name,
      sourceUrl: `https://x.com/i/status/${tweetId}`,
      canDownload: false,
      statusBadge: "METADATA_AND_PREVIEW",
      statusReason: "X (Twitter) Developer terms require OAuth 2.0 Bearer authorization for media object extraction. Direct scraping without API tokens is prohibited. Connect your X API Developer Key in System Settings.",
      formats,
      rawMeta: {
        tweetId,
      },
    };
  }
}
