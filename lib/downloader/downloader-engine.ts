import { validateSafeUrl } from "../security/ssrf";
import { SUPPORTED_PLATFORMS } from "./downloader-registry";
import { UnifiedMediaDetails, PlatformKey } from "./downloader-types";
import { DirectMediaProvider } from "../providers/direct-media-provider";
import { OfficialApiProvider } from "../providers/official-api-provider";
import { ExternalExtractionProvider } from "../providers/external-provider";

export interface DownloaderAnalyzeResult {
  success: boolean;
  platform: PlatformKey;
  platformName: string;
  media?: UnifiedMediaDetails;
  error?: string;
  isSsrfSafe: boolean;
}

export class DownloaderEngine {
  /**
   * Retrieves all registered supported platform configurations.
   */
  public static getSupportedPlatforms() {
    return SUPPORTED_PLATFORMS;
  }

  /**
   * Detects platform configuration matching a given URL.
   */
  public static detectPlatform(url: string) {
    if (!url) return undefined;
    return SUPPORTED_PLATFORMS.find((p) => p.patterns.some((pattern) => pattern.test(url)));
  }

  /**
   * Identifies platform and extracts media metadata & downloadable qualities.
   */
  public static async analyzeUrl(rawUrl: string): Promise<DownloaderAnalyzeResult> {
    if (!rawUrl || typeof rawUrl !== "string") {
      return {
        success: false,
        platform: "unknown",
        platformName: "Unknown",
        error: "Please enter a valid video link.",
        isSsrfSafe: false,
      };
    }

    const trimmedUrl = rawUrl.trim();

    // 1. SSRF and Domain security check
    const ssrfCheck = await validateSafeUrl(trimmedUrl);
    if (!ssrfCheck.isValid) {
      return {
        success: false,
        platform: "unknown",
        platformName: "Unknown",
        error: ssrfCheck.error || "URL violates security policies.",
        isSsrfSafe: false,
      };
    }

    const safeUrl = ssrfCheck.sanitizedUrl || trimmedUrl;

    // 2. Identify Platform
    let platformKey: PlatformKey = "unknown";
    let platformName = "Unknown";

    for (const config of SUPPORTED_PLATFORMS) {
      const matchesDomain = config.domains.some((d) => safeUrl.toLowerCase().includes(d));
      const matchesPattern = config.patterns.some((p) => p.test(safeUrl));
      if (matchesDomain || matchesPattern) {
        platformKey = config.key;
        platformName = config.name;
        break;
      }
    }

    // Check direct media
    if (platformKey === "unknown" && DirectMediaProvider.matches(safeUrl)) {
      platformKey = "direct";
      platformName = "Direct Media File";
    }

    // 3. Multi-tier Extraction Pipeline
    try {
      // Tier A: Direct Media Files
      if (platformKey === "direct") {
        const media = await DirectMediaProvider.resolve(safeUrl);
        return {
          success: true,
          platform: "direct",
          platformName: "Direct Media File",
          media,
          isSsrfSafe: true,
        };
      }

      // Tier B: Vimeo Native Player Config API
      if (platformKey === "vimeo") {
        const match = safeUrl.match(/\/(\d+)/);
        if (match) {
          const vimeoMedia = await OfficialApiProvider.fetchVimeoDetails(match[1]);
          if (vimeoMedia) {
            return {
              success: true,
              platform: "vimeo",
              platformName: "Vimeo",
              media: vimeoMedia,
              isSsrfSafe: true,
            };
          }
        }
      }

      // Tier C: Dailymotion Native Stream API
      if (platformKey === "dailymotion") {
        const match = safeUrl.match(/\/video\/([a-zA-Z0-9]+)/) || safeUrl.match(/dai\.ly\/([a-zA-Z0-9]+)/);
        if (match) {
          const dmMedia = await OfficialApiProvider.fetchDailymotionDetails(match[1]);
          if (dmMedia) {
            return {
              success: true,
              platform: "dailymotion",
              platformName: "Dailymotion",
              media: dmMedia,
              isSsrfSafe: true,
            };
          }
        }
      }

      // Tier D: Universal Stream Extraction (YouTube, TikTok, Instagram, Facebook, X, Reddit)
      const extractedMedia = await ExternalExtractionProvider.extract(safeUrl, platformKey);

      // Special enhancement for YouTube: augment with channel & playlist intelligence!
      if (platformKey === "youtube") {
        const videoIdMatch = safeUrl.match(/(?:v=|\/shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        const videoId = videoIdMatch ? videoIdMatch[1] : null;

        if (videoId) {
          const ytDetails = await OfficialApiProvider.fetchYouTubeDetails(videoId);

          if (extractedMedia) {
            // Merge deep intelligence
            extractedMedia.channelInfo = ytDetails.channelInfo;
            extractedMedia.channelVideos = ytDetails.channelVideos;
            extractedMedia.channelPlaylists = ytDetails.channelPlaylists;
            extractedMedia.description = ytDetails.description || extractedMedia.description;
            extractedMedia.authorAvatar = ytDetails.authorAvatar || extractedMedia.authorAvatar;
            return {
              success: true,
              platform: "youtube",
              platformName: "YouTube",
              media: extractedMedia,
              isSsrfSafe: true,
            };
          }

          // Fallback if extraction is delayed
          return {
            success: true,
            platform: "youtube",
            platformName: "YouTube",
            media: {
              id: videoId,
              title: ytDetails.title,
              description: ytDetails.description,
              thumbnailUrl: ytDetails.thumbnailUrl,
              author: ytDetails.author,
              authorUrl: ytDetails.authorUrl,
              authorAvatar: ytDetails.authorAvatar,
              durationSeconds: ytDetails.durationSeconds,
              platform: "youtube",
              platformName: "YouTube",
              sourceUrl: safeUrl,
              canDownload: false,
              channelInfo: ytDetails.channelInfo,
              channelVideos: ytDetails.channelVideos,
              qualities: [],
              statusNotice:
                "YouTube video information and channel discovery resolved. Stream extraction is currently protected by YouTube DRM policies.",
            },
            isSsrfSafe: true,
          };
        }
      }

      if (extractedMedia && extractedMedia.qualities.length > 0) {
        return {
          success: true,
          platform: platformKey,
          platformName,
          media: extractedMedia,
          isSsrfSafe: true,
        };
      }

      // Fallback: If no direct downloadable streams were found
      return {
        success: false,
        platform: platformKey,
        platformName,
        error: `Could not retrieve downloadable video streams from ${platformName}. The media may be private, restricted, or requires platform account authentication.`,
        isSsrfSafe: true,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to analyze video URL.";
      return {
        success: false,
        platform: platformKey,
        platformName,
        error: msg,
        isSsrfSafe: true,
      };
    }
  }
}
