import { platformRegistry } from "./platform-registry";
import { PlatformAdapter, MediaMetadata } from "./platform-types";
import { validateSafeUrl } from "../security/ssrf";

export interface DetectionResult {
  success: boolean;
  url: string;
  platformKey?: string;
  platformName?: string;
  mediaId?: string | null;
  adapter?: PlatformAdapter;
  metadata?: MediaMetadata;
  error?: string;
  isSsrfSafe: boolean;
}

export class PlatformDetector {
  /**
   * Fully detects platform, validates SSRF security, and retrieves authentic media metadata.
   */
  public static async analyzeUrl(rawUrl: string): Promise<DetectionResult> {
    if (!rawUrl || typeof rawUrl !== "string") {
      return {
        success: false,
        url: "",
        isSsrfSafe: false,
        error: "Please enter a valid URL.",
      };
    }

    const trimmedUrl = rawUrl.trim();

    // 1. SSRF and Domain security check
    const ssrfCheck = await validateSafeUrl(trimmedUrl);
    if (!ssrfCheck.isValid) {
      return {
        success: false,
        url: trimmedUrl,
        isSsrfSafe: false,
        error: ssrfCheck.error || "The URL violates security policies (SSRF or private IP restriction).",
      };
    }

    const safeUrl = ssrfCheck.sanitizedUrl || trimmedUrl;

    // 2. Platform recognition
    const adapter = platformRegistry.findMatchingAdapter(safeUrl);
    if (!adapter) {
      // If no specific adapter matched, let's test if URL headers point to video
      try {
        const headRes = await fetch(safeUrl, {
          method: "HEAD",
          headers: { "User-Agent": "VideoFlow-Platform/1.0" },
          signal: AbortSignal.timeout(4000),
        });
        const contentType = headRes.headers.get("content-type") || "";
        if (contentType.startsWith("video/") || contentType.startsWith("audio/")) {
          const directAdapter = platformRegistry.getAdapter("direct");
          if (directAdapter) {
            const metadata = await directAdapter.fetchMetadata(safeUrl);
            return {
              success: true,
              url: safeUrl,
              platformKey: directAdapter.key,
              platformName: directAdapter.name,
              mediaId: directAdapter.extractMediaId(safeUrl),
              adapter: directAdapter,
              metadata,
              isSsrfSafe: true,
            };
          }
        }
      } catch {
        // Continue to unsupported error
      }

      return {
        success: false,
        url: safeUrl,
        isSsrfSafe: true,
        error: "This URL does not match any currently supported video platforms or direct media files.",
      };
    }

    // 3. Extract media ID and metadata using the matching adapter
    try {
      const mediaId = adapter.extractMediaId(safeUrl);
      const metadata = await adapter.fetchMetadata(safeUrl);

      return {
        success: true,
        url: safeUrl,
        platformKey: adapter.key,
        platformName: adapter.name,
        mediaId,
        adapter,
        metadata,
        isSsrfSafe: true,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to fetch platform metadata.";
      return {
        success: false,
        url: safeUrl,
        platformKey: adapter.key,
        platformName: adapter.name,
        adapter,
        isSsrfSafe: true,
        error: message,
      };
    }
  }
}
