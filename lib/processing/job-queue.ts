import { EventEmitter } from "events";
import { prisma } from "../database/prisma";
import { DownloaderEngine } from "../downloader/downloader-engine";

export interface JobProgressEvent {
  jobId: string;
  status: string;
  progress: number;
  message?: string;
  metadata?: unknown;
  downloadUrl?: string;
  error?: string;
}

class JobEventEmitter extends EventEmitter {}

export const jobEvents = new JobEventEmitter();
jobEvents.setMaxListeners(100);

export class JobQueueService {
  public static async createDownloadJob(params: {
    url: string;
    userId?: string;
    guestId?: string;
    selectedFormatId?: string;
  }): Promise<string> {
    const { url, userId, guestId, selectedFormatId } = params;

    const job = await prisma.downloadJob.create({
      data: {
        url,
        userId: userId || null,
        guestId: guestId || null,
        platform: "universal",
        status: "WAITING",
        progress: 0,
        selectedFormat: selectedFormatId || "default",
      },
    });

    this.processDownloadJob(job.id).catch((err) => {
      console.error(`Failed to process job ${job.id}:`, err);
    });

    return job.id;
  }

  public static async processDownloadJob(jobId: string): Promise<void> {
    const updateJob = async (data: {
      status?: string;
      progress?: number;
      errorMessage?: string;
      metadataJson?: string;
      platform?: string;
      outputFileName?: string;
      outputFilePath?: string;
      outputFileSize?: bigint;
      durationSec?: number;
    }) => {
      const updated = await prisma.downloadJob.update({
        where: { id: jobId },
        data,
      });

      jobEvents.emit(`job:${jobId}`, {
        jobId,
        status: updated.status,
        progress: updated.progress,
        message: data.status,
        metadata: updated.metadataJson ? JSON.parse(updated.metadataJson) : undefined,
        downloadUrl: updated.outputFileName,
        error: updated.errorMessage || undefined,
      });

      return updated;
    };

    try {
      const job = await prisma.downloadJob.findUnique({ where: { id: jobId } });
      if (!job) return;

      // 1. Validating URL
      await updateJob({ status: "VALIDATING", progress: 15 });

      // 2. Detecting Platform & Streams
      await updateJob({ status: "DETECTING", progress: 35 });
      const detection = await DownloaderEngine.analyzeUrl(job.url);

      if (!detection.success || !detection.media) {
        await updateJob({
          status: "FAILED",
          progress: 100,
          errorMessage: detection.error || "Unable to extract video streams.",
        });
        return;
      }

      const m = detection.media;
      const bestQuality = m.qualities[0];

      await updateJob({
        status: "RETRIEVING",
        progress: 60,
        platform: m.platform,
        metadataJson: JSON.stringify(m),
        durationSec: m.durationSeconds,
      });

      // 3. Prepare direct or streaming download endpoint
      await updateJob({ status: "PREPARING", progress: 85 });

      const cleanTitle = (m.title || "video").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 50);
      const ext = bestQuality?.format || "mp4";
      const filename = `${cleanTitle}.${ext}`;

      let downloadUrl = "";
      if (bestQuality?.videoStreamUrl) {
        const p = new URLSearchParams({
          videoUrl: bestQuality.videoStreamUrl,
          filename,
          format: ext,
          sourceUrl: job.url,
          platform: m.platform,
        });
        if (bestQuality.audioStreamUrl) p.set("audioUrl", bestQuality.audioStreamUrl);
        downloadUrl = `/api/download/stream?${p.toString()}`;
      } else if (bestQuality?.downloadUrl) {
        downloadUrl = `/api/download/stream?videoUrl=${encodeURIComponent(bestQuality.downloadUrl)}&filename=${encodeURIComponent(filename)}&format=${ext}`;
      }

      await updateJob({
        status: "COMPLETED",
        progress: 100,
        outputFileName: downloadUrl,
        outputFileSize: bestQuality?.fileSizeBytes ? BigInt(bestQuality.fileSizeBytes) : undefined,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Processing error";
      await updateJob({
        status: "FAILED",
        progress: 100,
        errorMessage: message,
      });
    }
  }
}
