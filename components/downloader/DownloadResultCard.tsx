"use client";

import React, { useState } from "react";
import {
  Download,
  CheckCircle,
  ExternalLink,
  RefreshCw,
  FileVideo,
  ListPlus,
  Play,
  Users,
  Film,
  Calendar,
  Eye,
  Check,
} from "lucide-react";
import { UnifiedMediaDetails, VideoQualityOption } from "@/lib/downloader/downloader-types";
import { Button } from "../ui/Button";
import { PlatformIcon } from "../ui/PlatformIcon";

interface DownloadResultCardProps {
  media: UnifiedMediaDetails;
  onReset: () => void;
  onAddToQueue?: (item: UnifiedMediaDetails) => void;
}

export function DownloadResultCard({ media, onReset, onAddToQueue }: DownloadResultCardProps) {
  const [selectedQualityId, setSelectedQualityId] = useState<string>(
    media.qualities[0]?.id || "default"
  );
  const [isDownloading, setIsDownloading] = useState(false);
  const [addedToQueue, setAddedToQueue] = useState(false);

  const selectedQuality =
    media.qualities.find((q) => q.id === selectedQualityId) || media.qualities[0];

  const handleDownload = () => {
    if (!selectedQuality) return;
    setIsDownloading(true);

    const cleanTitle = (media.title || "video").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60);
    const ext = selectedQuality.format || "mp4";
    const filename = `${cleanTitle}_${selectedQuality.id}.${ext}`;

    // Build streaming endpoint URL
    const streamParams = new URLSearchParams({
      filename,
      format: ext,
      sourceUrl: media.sourceUrl,
      platform: media.platform,
    });

    if (selectedQuality.videoStreamUrl) {
      streamParams.set("videoUrl", selectedQuality.videoStreamUrl);
    } else if (selectedQuality.downloadUrl) {
      streamParams.set("videoUrl", selectedQuality.downloadUrl);
    }

    if (selectedQuality.audioStreamUrl) {
      streamParams.set("audioUrl", selectedQuality.audioStreamUrl);
    }

    if (selectedQuality.userAgent) {
      streamParams.set("ua", selectedQuality.userAgent);
    }

    if (selectedQuality.referer) {
      streamParams.set("ref", selectedQuality.referer);
    }

    const downloadEndpoint = `/api/download/stream?${streamParams.toString()}`;

    // Trigger genuine browser download
    const link = document.createElement("a");
    link.href = downloadEndpoint;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => setIsDownloading(false), 3000);
  };

  const handleQueueClick = () => {
    if (onAddToQueue) {
      onAddToQueue(media);
      setAddedToQueue(true);
      setTimeout(() => setAddedToQueue(false), 2500);
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const formatNumber = (num?: number | string) => {
    if (!num) return null;
    const n = typeof num === "string" ? parseInt(num, 10) : num;
    if (isNaN(n)) return num;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toLocaleString();
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card overflow-hidden space-y-0">
      {/* Top Header */}
      <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between bg-[#FBFBFA]">
        <div className="flex items-center gap-2.5">
          <PlatformIcon platform={media.platform} size={20} />
          <span className="font-semibold text-sm text-[#171717]">{media.platformName}</span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${
              media.canDownload
                ? "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]"
                : "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]"
            }`}
          >
            {media.canDownload ? "Download Ready" : "Platform Protected"}
          </span>
        </div>

        <button
          onClick={onReset}
          className="text-xs text-[#737373] hover:text-[#171717] flex items-center gap-1 font-medium transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Link</span>
        </button>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Media Thumbnail & Video Details */}
        <div className="md:col-span-5 space-y-3">
          <div className="relative aspect-video w-full bg-[#F2F2F0] rounded-lg overflow-hidden border border-[#E5E5E5] flex items-center justify-center">
            {media.thumbnailUrl ? (
              <img
                src={media.thumbnailUrl}
                alt={media.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[#737373]">
                <FileVideo className="w-12 h-12 stroke-[1.5]" />
                <span className="text-xs mt-2">Media File</span>
              </div>
            )}
            {media.durationSeconds > 0 && (
              <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white rounded text-[11px] font-mono">
                {formatDuration(media.durationSeconds)}
              </div>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap gap-2 text-xs text-[#737373]">
            {media.views && (
              <span className="px-2 py-0.5 bg-[#F2F2F0] rounded flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {formatNumber(media.views)} views
              </span>
            )}
            {media.uploadDate && (
              <span className="px-2 py-0.5 bg-[#F2F2F0] rounded flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {media.uploadDate.slice(0, 10)}
              </span>
            )}
            {media.category && (
              <span className="px-2 py-0.5 bg-[#F2F2F0] rounded flex items-center gap-1">
                <Film className="w-3 h-3" />
                {media.category}
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Title, Author, Formats & Download */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-[#171717] leading-snug line-clamp-2">
              {media.title}
            </h2>

            {/* Author Attribution */}
            <div className="flex items-center gap-2 pt-1">
              {media.authorAvatar && (
                <img
                  src={media.authorAvatar}
                  alt={media.author}
                  className="w-6 h-6 rounded-full object-cover border border-[#E5E5E5]"
                />
              )}
              <span className="text-xs text-[#737373]">
                By:{" "}
                {media.authorUrl ? (
                  <a
                    href={media.authorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#171717] hover:underline inline-flex items-center gap-0.5"
                  >
                    {media.author}
                    <ExternalLink className="w-3 h-3 text-[#737373]" />
                  </a>
                ) : (
                  <strong className="text-[#171717]">{media.author}</strong>
                )}
              </span>
            </div>

            {media.statusNotice && (
              <p className="text-xs text-[#737373] p-2.5 bg-[#F7F7F5] border border-[#E5E5E5] rounded leading-relaxed">
                {media.statusNotice}
              </p>
            )}
          </div>

          {/* Quality & Format Options */}
          {media.qualities && media.qualities.length > 0 ? (
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#737373]">
                Available Video Qualities:
              </label>

              <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
                {media.qualities.map((q) => {
                  const isSelected = selectedQualityId === q.id;
                  return (
                    <div
                      key={q.id}
                      onClick={() => setSelectedQualityId(q.id)}
                      className={`p-3 border rounded-lg cursor-pointer flex items-center justify-between transition-colors ${
                        isSelected
                          ? "border-[#171717] bg-[#F7F7F5]"
                          : "border-[#E5E5E5] hover:border-[#737373] bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className="font-semibold text-xs text-[#171717] block">
                          {q.label}
                        </span>
                        <span className="text-[11px] text-[#737373]">
                          {q.format.toUpperCase()} • {q.resolution || (q.hasVideo ? "Video" : "Audio Track")}{" "}
                          {q.fileSizeEstimate ? `• ~${q.fileSizeEstimate}` : ""}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {q.fps && q.fps > 30 && (
                          <span className="px-1.5 py-0.5 bg-[#E5E5E5] rounded text-[10px] font-mono font-semibold text-[#171717]">
                            {q.fps}fps
                          </span>
                        )}
                        <input
                          type="radio"
                          name="qualitySelect"
                          checked={isSelected}
                          onChange={() => setSelectedQualityId(q.id)}
                          className="w-4 h-4 text-[#171717] focus:ring-0"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] rounded text-xs text-[#991C1C]">
              No direct downloadable streams were exposed by this source under current platform permissions.
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            {media.canDownload && selectedQuality ? (
              <>
                <Button
                  onClick={handleDownload}
                  variant="primary"
                  size="lg"
                  isLoading={isDownloading}
                  className="flex-1 gap-2 bg-[#171717] hover:bg-[#262626]"
                >
                  <Download className="w-4 h-4" />
                  <span>Download {selectedQuality.label}</span>
                </Button>

                {onAddToQueue && (
                  <Button
                    onClick={handleQueueClick}
                    variant="outline"
                    size="lg"
                    className="gap-2 shrink-0"
                  >
                    {addedToQueue ? <Check className="w-4 h-4 text-[#15803D]" /> : <ListPlus className="w-4 h-4" />}
                    <span>{addedToQueue ? "Added to Queue" : "Add to Queue"}</span>
                  </Button>
                )}
              </>
            ) : (
              <a
                href={media.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button variant="outline" size="md" className="w-full gap-2">
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Video on {media.platformName}</span>
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Advanced YouTube Channel Intelligence Box */}
      {media.channelInfo && (
        <div className="p-6 border-t border-[#E5E5E5] bg-[#FBFBFA] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={media.channelInfo.avatarUrl}
                alt={media.channelInfo.title}
                className="w-10 h-10 rounded-full object-cover border border-[#E5E5E5]"
              />
              <div>
                <h3 className="font-bold text-sm text-[#171717]">{media.channelInfo.title}</h3>
                <span className="text-xs text-[#737373]">
                  {media.channelInfo.subscriberCount} • Channel Intelligence
                </span>
              </div>
            </div>

            <a
              href={media.channelInfo.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#171717] hover:underline flex items-center gap-1"
            >
              <span>Visit Official Channel</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#737373]" />
            </a>
          </div>

          {/* Channel Uploads Preview */}
          {media.channelVideos && media.channelVideos.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#E5E5E5]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#737373] block">
                Latest Channel Uploads:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {media.channelVideos.slice(0, 3).map((v) => (
                  <a
                    key={v.id}
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-[#FFFFFF] border border-[#E5E5E5] rounded hover:border-[#171717] transition-colors group space-y-1.5"
                  >
                    <img
                      src={v.thumbnail}
                      alt={v.title}
                      className="w-full aspect-video object-cover rounded"
                    />
                    <p className="text-[11px] font-medium text-[#171717] line-clamp-1 group-hover:underline">
                      {v.title}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
