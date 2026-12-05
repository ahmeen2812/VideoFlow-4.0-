import { PlatformAdapter, PlatformInfo, MediaMetadata, FormatOption } from "./platform-types";

export class YouTubeAdapter implements PlatformAdapter {
  readonly key = "youtube";
  readonly name = "YouTube";
  readonly domains = ["youtube.com", "youtu.be", "m.youtube.com", "www.youtube.com"];

  getInfo(): PlatformInfo {
    return {
      key: this.key,
      name: this.name,
      domains: this.domains,
      brandColor: "#FF0000",
      logoSvgPath: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
      integrationStatus: "METADATA_AND_PREVIEW",
      description: "Official oEmbed metadata inspection, thumbnail retrieval, and embed playback.",
      supportedFeatures: ["Metadata Inspection", "High-Res Thumbnail", "Embed Player", "Channel OAuth2 API"],
      capabilities: ["METADATA", "PREVIEW"],
      requiresAuth: true,
      authType: "OAUTH2",
      officialDocUrl: "https://developers.google.com/youtube/v3",
    };
  }

  matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      return host === "youtube.com" || host === "youtu.be" || host === "m.youtube.com";
    } catch {
      return false;
    }
  }

  extractMediaId(url: string): string | null {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("youtu.be")) {
        return parsed.pathname.slice(1).split("?")[0] || null;
      }
      if (parsed.pathname.includes("/shorts/")) {
        return parsed.pathname.split("/shorts/")[1]?.split("?")[0] || null;
      }
      if (parsed.pathname.includes("/embed/")) {
        return parsed.pathname.split("/embed/")[1]?.split("?")[0] || null;
      }
      return parsed.searchParams.get("v");
    } catch {
      return null;
    }
  }

  async fetchMetadata(url: string): Promise<MediaMetadata> {
    const videoId = this.extractMediaId(url);
    if (!videoId) {
      throw new Error("Could not extract a valid YouTube video ID from the provided link.");
    }

    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;

    let title = `YouTube Video (${videoId})`;
    let author = "YouTube Creator";
    let authorUrl = "https://www.youtube.com";
    let thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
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
        width = data.width || width;
        height = data.height || height;
      }
    } catch {
      // Fallback to inferred metadata
    }

    const formats: FormatOption[] = [
      {
        id: "yt-preview",
        label: "Authorised Embed Player & Preview",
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
      description: `Official YouTube media item hosted by ${author}. Access complies with YouTube Terms of Service.`,
      author,
      authorUrl,
      thumbnailUrl,
      width,
      height,
      platform: this.key,
      platformName: this.name,
      sourceUrl: `https://www.youtube.com/watch?v=${videoId}`,
      canDownload: false,
      statusBadge: "METADATA_AND_PREVIEW",
      statusReason: "Under YouTube Terms of Service and DRM policies, direct offline extraction is not permitted. VideoFlow provides official metadata inspection, high-resolution thumbnail generation, and authorised embed playback. To download your own channel uploads, connect your Google OAuth account.",
      formats,
      rawMeta: {
        videoId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      },
    };
  }
}
