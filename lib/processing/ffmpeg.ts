import { spawn } from "child_process";
import fs from "fs";
import path from "path";

// Attempt to resolve bundled installer paths without webpack static parsing
let bundledFfmpegPath: string | null = null;
let bundledFfprobePath: string | null = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const runtimeRequire = typeof (globalThis as any).__non_webpack_require__ !== "undefined"
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? (globalThis as any).__non_webpack_require__
    : eval("require");

  bundledFfmpegPath = runtimeRequire("@ffmpeg-installer/ffmpeg")?.path || null;
  bundledFfprobePath = runtimeRequire("@ffprobe-installer/ffprobe")?.path || null;
} catch {
  // Ignore fallback to system ffmpeg/ffprobe
}

export function getFfmpegPath(): string {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  if (bundledFfmpegPath && fs.existsSync(bundledFfmpegPath)) {
    return bundledFfmpegPath;
  }
  return "ffmpeg";
}

export function getFfprobePath(): string {
  if (process.env.FFPROBE_PATH && fs.existsSync(process.env.FFPROBE_PATH)) {
    return process.env.FFPROBE_PATH;
  }
  if (bundledFfprobePath && fs.existsSync(bundledFfprobePath)) {
    return bundledFfprobePath;
  }
  return "ffprobe";
}

export interface FfprobeStream {
  index: number;
  codec_name: string;
  codec_long_name?: string;
  codec_type: "video" | "audio" | "subtitle" | "data";
  width?: number;
  height?: number;
  r_frame_rate?: string;
  bit_rate?: string;
  sample_rate?: string;
  channels?: number;
  duration?: string;
}

export interface FfprobeFormat {
  filename: string;
  nb_streams: number;
  format_name: string;
  format_long_name: string;
  duration: string;
  size: string;
  bit_rate: string;
}

export interface MediaProbeResult {
  format: FfprobeFormat;
  streams: FfprobeStream[];
  videoStream?: FfprobeStream;
  audioStream?: FfprobeStream;
  durationSeconds: number;
  resolution?: string;
  fps?: number;
  fileSizeBytes: number;
}

/**
 * Execute FFprobe safely using array arguments.
 */
export async function probeMedia(inputPath: string): Promise<MediaProbeResult> {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Media file not found at: ${inputPath}`);
  }

  const ffprobe = getFfprobePath();
  const args = [
    "-v", "quiet",
    "-print_format", "json",
    "-show_format",
    "-show_streams",
    inputPath,
  ];

  return new Promise((resolve, reject) => {
    const proc = spawn(ffprobe, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        return reject(new Error(`FFprobe failed with code ${code}: ${stderr}`));
      }

      try {
        const data = JSON.parse(stdout);
        const streams: FfprobeStream[] = data.streams || [];
        const videoStream = streams.find((s) => s.codec_type === "video");
        const audioStream = streams.find((s) => s.codec_type === "audio");
        const durationSeconds = parseFloat(data.format?.duration || "0");
        const fileSizeBytes = parseInt(data.format?.size || "0", 10);

        let fps: number | undefined;
        if (videoStream?.r_frame_rate) {
          const [num, den] = videoStream.r_frame_rate.split("/").map(Number);
          if (den && den > 0) fps = Math.round((num / den) * 100) / 100;
        }

        const resolution = videoStream?.width && videoStream?.height
          ? `${videoStream.width}x${videoStream.height}`
          : undefined;

        resolve({
          format: data.format,
          streams,
          videoStream,
          audioStream,
          durationSeconds,
          resolution,
          fps,
          fileSizeBytes,
        });
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Parse error";
        reject(new Error(`Failed to parse FFprobe output: ${message}`));
      }
    });

    proc.on("error", (err) => {
      reject(err);
    });
  });
}

export interface FfmpegRunOptions {
  args: string[];
  durationSeconds?: number;
  onProgress?: (progressPercent: number) => void;
  signal?: AbortSignal;
}

/**
 * Execute FFmpeg process safely with structured arguments and progress tracking.
 */
export async function runFfmpegSafe(options: FfmpegRunOptions): Promise<void> {
  const ffmpeg = getFfmpegPath();
  const { args, durationSeconds, onProgress, signal } = options;

  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpeg, args, { stdio: ["ignore", "pipe", "pipe"] });

    if (signal) {
      signal.addEventListener("abort", () => {
        try {
          proc.kill("SIGKILL");
        } catch {
          // Ignore
        }
        reject(new Error("Media processing was aborted."));
      });
    }

    let stderr = "";

    proc.stderr.on("data", (chunk) => {
      const text = chunk.toString();
      stderr += text;

      if (onProgress && durationSeconds && durationSeconds > 0) {
        // Parse "time=00:01:23.45"
        const match = text.match(/time=(\d{2}):(\d{2}):(\d{2}\.\d{2})/);
        if (match) {
          const hours = parseFloat(match[1]);
          const minutes = parseFloat(match[2]);
          const seconds = parseFloat(match[3]);
          const currentTime = hours * 3600 + minutes * 60 + seconds;
          const pct = Math.min(99, Math.max(1, Math.round((currentTime / durationSeconds) * 100)));
          onProgress(pct);
        }
      }
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        return reject(new Error(`FFmpeg error (code ${code}): ${stderr.slice(-600)}`));
      }
      if (onProgress) onProgress(100);
      resolve();
    });

    proc.on("error", (err) => {
      reject(err);
    });
  });
}
