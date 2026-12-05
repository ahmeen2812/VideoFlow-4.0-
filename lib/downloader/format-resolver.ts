import { VideoQualityOption } from "./downloader-types";

export interface RawStreamFormat {
  format_id?: string;
  ext?: string;
  height?: number;
  width?: number;
  fps?: number;
  filesize?: number;
  filesize_approx?: number;
  vcodec?: string;
  acodec?: string;
  url?: string;
  format_note?: string;
  tbr?: number;
  resolution?: string;
  protocol?: string;
  http_headers?: Record<string, string>;
}

function isHlsOrDashManifest(f: RawStreamFormat): boolean {
  const proto = (f.protocol || "").toLowerCase();
  const url = (f.url || "").toLowerCase();
  return (
    proto.includes("m3u8") ||
    proto.includes("dash") ||
    url.includes(".m3u8") ||
    url.includes("/hls_playlist/") ||
    url.includes("/hls_variant/")
  );
}

function isH264Codec(vcodec?: string): boolean {
  if (!vcodec) return false;
  const c = vcodec.toLowerCase();
  return c.startsWith("avc1") || c.startsWith("h264");
}

export class FormatResolver {
  public static resolveQualities(formats: RawStreamFormat[]): VideoQualityOption[] {
    if (!formats || !Array.isArray(formats) || formats.length === 0) {
      return [];
    }

    // 1. Find the best audio-only stream (strongly prefer direct HTTPS non-manifest streams)
    const audioStreams = formats
      .filter((f) => f.url && f.acodec && f.acodec !== "none" && (!f.vcodec || f.vcodec === "none"))
      .sort((a, b) => {
        const aManifest = isHlsOrDashManifest(a) ? 1 : 0;
        const bManifest = isHlsOrDashManifest(b) ? 1 : 0;
        if (aManifest !== bManifest) return aManifest - bManifest;

        // Prefer m4a/aac for seamless MP4 muxing
        const aM4a = a.ext === "m4a" ? 0 : 1;
        const bM4a = b.ext === "m4a" ? 0 : 1;
        if (aM4a !== bM4a) return aM4a - bM4a;

        return (b.tbr || 0) - (a.tbr || 0);
      });

    const bestAudio = audioStreams[0];

    // 2. Identify video streams with height
    const videoStreams = formats.filter(
      (f) => f.url && f.height && f.height > 0 && f.vcodec && f.vcodec !== "none"
    );

    // Group video streams by standard resolution targets
    const targets = [
      { height: 2160, label: "2160p 4K Ultra HD", score: 2160 },
      { height: 1440, label: "1440p 2K Quad HD", score: 1440 },
      { height: 1080, label: "1080p Full HD", score: 1080 },
      { height: 720, label: "720p HD", score: 720 },
      { height: 480, label: "480p SD", score: 480 },
      { height: 360, label: "360p Mobile", score: 360 },
      { height: 240, label: "240p Standard", score: 240 },
    ];

    const qualities: VideoQualityOption[] = [];

    for (const target of targets) {
      // Find candidate formats matching this height
      const matches = videoStreams.filter(
        (f) => f.height && Math.abs(f.height - target.height) <= 30
      );

      if (matches.length > 0) {
        matches.sort((a, b) => {
          // 1. Strongly prefer direct HTTP/HTTPS over HLS m3u8/DASH manifests (prevents 800KB stalls!)
          const aManifest = isHlsOrDashManifest(a) ? 1 : 0;
          const bManifest = isHlsOrDashManifest(b) ? 1 : 0;
          if (aManifest !== bManifest) return aManifest - bManifest;

          // 2. Prefer mp4 container
          const aMp4 = a.ext === "mp4" ? 0 : 1;
          const bMp4 = b.ext === "mp4" ? 0 : 1;
          if (aMp4 !== bMp4) return aMp4 - bMp4;

          // 3. Prefer H.264 (avc1) for universal device playback & MP4 muxing compatibility
          const aH264 = isH264Codec(a.vcodec) ? 0 : 1;
          const bH264 = isH264Codec(b.vcodec) ? 0 : 1;
          if (aH264 !== bH264) return aH264 - bH264;

          // 4. Highest bitrate
          return (b.tbr || 0) - (a.tbr || 0);
        });

        const bestMatch = matches[0];
        const hasDirectAudio = Boolean(bestMatch.acodec && bestMatch.acodec !== "none");
        const sizeBytes = bestMatch.filesize || bestMatch.filesize_approx;

        const formatBytes = (bytes?: number) => {
          if (!bytes) return undefined;
          const mb = bytes / (1024 * 1024);
          return `${mb.toFixed(1)} MB`;
        };

        const outFormat = bestMatch.ext === "webm" && hasDirectAudio ? "webm" : "mp4";

        qualities.push({
          id: `${target.height}p-${outFormat}`,
          label: target.label,
          format: outFormat as "mp4" | "webm",
          resolution: `${bestMatch.width || Math.round(target.height * 1.77)}x${bestMatch.height || target.height}`,
          qualityScore: target.score,
          fileSizeBytes: sizeBytes,
          fileSizeEstimate: formatBytes(sizeBytes),
          hasAudio: true,
          hasVideo: true,
          fps: bestMatch.fps,
          videoCodec: bestMatch.vcodec,
          audioCodec: hasDirectAudio ? bestMatch.acodec : bestAudio?.acodec || "aac",
          downloadUrl: hasDirectAudio ? bestMatch.url : undefined,
          requiresMuxing: !hasDirectAudio && Boolean(bestAudio?.url),
          videoStreamUrl: bestMatch.url,
          audioStreamUrl: !hasDirectAudio ? bestAudio?.url : undefined,
          userAgent: bestMatch.http_headers?.["User-Agent"],
          referer: bestMatch.http_headers?.["Referer"],
        });
      }
    }

    // 3. Add MP3 Audio Option if an audio stream is available
    if (bestAudio?.url) {
      const audioSize = bestAudio.filesize || bestAudio.filesize_approx;
      qualities.push({
        id: "audio-mp3",
        label: "Audio Track Only (MP3)",
        format: "mp3",
        qualityScore: 128,
        fileSizeBytes: audioSize,
        fileSizeEstimate: audioSize ? `${(audioSize / (1024 * 1024)).toFixed(1)} MB` : undefined,
        hasAudio: true,
        hasVideo: false,
        audioCodec: bestAudio.acodec || "mp3",
        downloadUrl: bestAudio.url,
        requiresMuxing: false,
        audioStreamUrl: bestAudio.url,
        userAgent: bestAudio.http_headers?.["User-Agent"],
        referer: bestAudio.http_headers?.["Referer"],
      });
    }

    return qualities;
  }
}
