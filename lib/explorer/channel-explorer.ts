import { spawn } from "child_process";
import { validateSafeUrl } from "../security/ssrf";
import { OfficialApiProvider } from "../providers/official-api-provider";

export interface ChannelVideoItem {
  id: string;
  url: string;
  title: string;
  thumbnailUrl?: string;
  durationFormatted?: string;
  durationSeconds?: number;
  uploadDate?: string;
  isEligible: boolean;
  statusNote?: string;
}

export interface ChannelDetails {
  platform: string;
  channelId?: string;
  channelTitle: string;
  channelUrl: string;
  avatarUrl?: string;
  description?: string;
  subscriberCount?: string;
  totalVideosCount?: number;
  videos: ChannelVideoItem[];
}

export interface PlaylistDetails {
  platform: string;
  playlistId: string;
  title: string;
  channelTitle?: string;
  coverUrl?: string;
  videoCount: number;
  videos: ChannelVideoItem[];
}

export class ChannelExplorerService {
  /**
   * Resolves channel metadata and public video list.
   */
  public static async exploreChannel(channelUrl: string, maxItems: number = 30): Promise<ChannelDetails> {
    const safeCheck = await validateSafeUrl(channelUrl);
    if (!safeCheck.isValid) {
      throw new Error(safeCheck.error || "Security policy violation on channel URL.");
    }

    const cleanUrl = safeCheck.sanitizedUrl || channelUrl;

    return new Promise((resolve, reject) => {
      // Use yt-dlp to inspect flat playlist / channel entries without downloading media
      const child = spawn(
        "python",
        [
          "-m",
          "yt_dlp",
          "--dump-single-json",
          "--flat-playlist",
          "--playlist-end",
          String(maxItems),
          "--no-warnings",
          "--no-check-certificates",
          cleanUrl,
        ],
        { stdio: ["ignore", "pipe", "pipe"] }
      );

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });

      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      child.on("close", (code) => {
        if (code !== 0 || !stdout) {
          // Fallback to basic channel info from OfficialApiProvider if available
          return resolve({
            platform: "youtube",
            channelTitle: "Channel",
            channelUrl: cleanUrl,
            videos: [],
          });
        }

        try {
          const data = JSON.parse(stdout);
          const entries: any[] = Array.isArray(data.entries) ? data.entries : [];

          const videos: ChannelVideoItem[] = entries.map((entry, idx) => {
            const videoId = entry.id || String(idx);
            const entryUrl = entry.url
              ? entry.url.startsWith("http")
                ? entry.url
                : `https://www.youtube.com/watch?v=${videoId}`
              : `https://www.youtube.com/watch?v=${videoId}`;

            return {
              id: videoId,
              url: entryUrl,
              title: entry.title || `Video #${idx + 1}`,
              thumbnailUrl: entry.thumbnail || entry.thumbnails?.[0]?.url,
              durationSeconds: entry.duration,
              durationFormatted: entry.duration ? `${Math.floor(entry.duration / 60)}:${String(Math.floor(entry.duration % 60)).padStart(2, "0")}` : undefined,
              isEligible: true,
              statusNote: "Eligible for stream resolution",
            };
          });

          resolve({
            platform: data.extractor_key?.toLowerCase() || "youtube",
            channelId: data.channel_id || data.id,
            channelTitle: data.channel || data.uploader || data.title || "Channel",
            channelUrl: data.channel_url || cleanUrl,
            avatarUrl: data.thumbnails?.[0]?.url,
            description: data.description,
            subscriberCount: data.channel_follower_count ? `${(data.channel_follower_count / 1000).toFixed(1)}K` : undefined,
            totalVideosCount: data.playlist_count || videos.length,
            videos,
          });
        } catch (err: any) {
          reject(new Error("Failed to parse channel response."));
        }
      });
    });
  }

  /**
   * Resolves playlist metadata and video items.
   */
  public static async explorePlaylist(playlistUrl: string, maxItems: number = 50): Promise<PlaylistDetails> {
    const safeCheck = await validateSafeUrl(playlistUrl);
    if (!safeCheck.isValid) {
      throw new Error(safeCheck.error || "Security policy violation on playlist URL.");
    }

    const cleanUrl = safeCheck.sanitizedUrl || playlistUrl;

    return new Promise((resolve, reject) => {
      const child = spawn(
        "python",
        [
          "-m",
          "yt_dlp",
          "--dump-single-json",
          "--flat-playlist",
          "--playlist-end",
          String(maxItems),
          "--no-warnings",
          cleanUrl,
        ],
        { stdio: ["ignore", "pipe", "pipe"] }
      );

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });

      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      child.on("close", (code) => {
        if (code !== 0 || !stdout) {
          return reject(new Error(stderr || "Unable to retrieve playlist entries."));
        }

        try {
          const data = JSON.parse(stdout);
          const entries: any[] = Array.isArray(data.entries) ? data.entries : [];

          const videos: ChannelVideoItem[] = entries.map((entry, idx) => {
            const videoId = entry.id || String(idx);
            const entryUrl = entry.url
              ? entry.url.startsWith("http")
                ? entry.url
                : `https://www.youtube.com/watch?v=${videoId}`
              : `https://www.youtube.com/watch?v=${videoId}`;

            return {
              id: videoId,
              url: entryUrl,
              title: entry.title || `Playlist Item #${idx + 1}`,
              thumbnailUrl: entry.thumbnail || entry.thumbnails?.[0]?.url,
              durationSeconds: entry.duration,
              durationFormatted: entry.duration ? `${Math.floor(entry.duration / 60)}:${String(Math.floor(entry.duration % 60)).padStart(2, "0")}` : undefined,
              isEligible: true,
              statusNote: "Ready to download",
            };
          });

          resolve({
            platform: data.extractor_key?.toLowerCase() || "youtube",
            playlistId: data.id || "playlist",
            title: data.title || "Curated Playlist",
            channelTitle: data.uploader || data.channel,
            coverUrl: data.thumbnails?.[0]?.url,
            videoCount: entries.length,
            videos,
          });
        } catch {
          reject(new Error("Failed to parse playlist structure."));
        }
      });
    });
  }
}
