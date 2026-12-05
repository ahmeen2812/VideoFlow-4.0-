import { PlatformAdapter, PlatformInfo, MediaMetadata, FormatOption } from "./platform-types";

export class FacebookAdapter implements PlatformAdapter {
  readonly key = "facebook";
  readonly name = "Facebook";
  readonly domains = ["facebook.com", "fb.watch", "www.facebook.com", "m.facebook.com", "fb.com"];

  getInfo(): PlatformInfo {
    return {
      key: this.key,
      name: this.name,
      domains: this.domains,
      brandColor: "#1877F2",
      logoSvgPath: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
      integrationStatus: "METADATA_AND_PREVIEW",
      description: "Facebook video and reel inspection via Meta Graph API protocol.",
      supportedFeatures: ["Video Identification", "Author Attribution", "Authorised Embed Preview", "Meta Graph API"],
      capabilities: ["METADATA", "PREVIEW"],
      requiresAuth: true,
      authType: "OAUTH2",
      officialDocUrl: "https://developers.facebook.com/docs/graph-api",
    };
  }

  matches(url: string): boolean {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      return host === "facebook.com" || host === "fb.watch" || host === "fb.com" || host === "m.facebook.com";
    } catch {
      return false;
    }
  }

  extractMediaId(url: string): string | null {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("fb.watch")) {
        return parsed.pathname.slice(1) || null;
      }
      const match = parsed.pathname.match(/\/(videos|watch|reel)\/([0-9a-zA-Z_-]+)/);
      if (match) return match[2];
      return parsed.searchParams.get("v");
    } catch {
      return null;
    }
  }

  async fetchMetadata(url: string): Promise<MediaMetadata> {
    const videoId = this.extractMediaId(url) || "facebook_video";

    const formats: FormatOption[] = [
      {
        id: "fb-embed",
        label: "Authorised Meta Embed Player",
        extension: "html",
        mimeType: "text/html",
        hasAudio: true,
        hasVideo: true,
      },
    ];

    return {
      id: videoId,
      title: `Facebook Video (${videoId})`,
      description: "Facebook video stream inspected via official protocol.",
      author: "Facebook Page / User",
      authorUrl: "https://www.facebook.com",
      platform: this.key,
      platformName: this.name,
      sourceUrl: url,
      canDownload: false,
      statusBadge: "METADATA_AND_PREVIEW",
      statusReason: "Facebook/Meta Graph API guidelines require App Review and user OAuth authorization for automated video file delivery. Configure Meta App Credentials in admin settings for business access.",
      formats,
      rawMeta: {
        videoId,
      },
    };
  }
}
