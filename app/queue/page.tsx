"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  ListOrdered,
  Plus,
  Play,
  Download,
  Archive,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Radio,
  ListVideo,
  Sparkles,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { PlatformIcon } from "@/components/ui/PlatformIcon";

interface QueueItem {
  id: string;
  url: string;
  title: string;
  thumbnailUrl: string;
  platform: string;
  format: string;
  resolution: string;
  fileSize?: string;
  status: "WAITING" | "PROCESSING" | "COMPLETED" | "FAILED";
  progress: number;
  downloadUrl?: string;
  error?: string;
}

interface ExplorerVideo {
  id: string;
  url: string;
  title: string;
  thumbnailUrl?: string;
  durationFormatted?: string;
}

function DownloadQueueContent() {
  const searchParams = useSearchParams();
  const [urlsInput, setUrlsInput] = useState("");
  const [items, setItems] = useState<QueueItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Channel & Playlist Explorer Modal State
  const [explorerMode, setExplorerMode] = useState<"channel" | "playlist" | null>(null);
  const [explorerUrl, setExplorerUrl] = useState("");
  const [explorerLoading, setExplorerLoading] = useState(false);
  const [explorerError, setExplorerError] = useState<string | null>(null);
  const [explorerChannel, setExplorerChannel] = useState<any | null>(null);
  const [explorerPlaylist, setExplorerPlaylist] = useState<any | null>(null);
  const [selectedVideoUrls, setSelectedVideoUrls] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("vf_queue_urls");
      if (stored) {
        try {
          const list = JSON.parse(stored);
          if (Array.isArray(list) && list.length > 0) {
            setUrlsInput(list.join("\n"));
            sessionStorage.removeItem("vf_queue_urls");
          }
        } catch {}
      }
    }

    const prefill = searchParams.get("prefill") || searchParams.get("playlistUrl");
    if (prefill) {
      setUrlsInput((prev) => (prev ? `${prev}\n${prefill}` : prefill));
    }
  }, [searchParams]);

  const handleAddItems = async () => {
    setError(null);
    const rawUrls = urlsInput
      .split("\n")
      .map((u) => u.trim())
      .filter((u) => u.length > 0);

    if (rawUrls.length === 0) {
      setError("Please paste at least one video link.");
      return;
    }

    const newItems: QueueItem[] = rawUrls.map((url, idx) => ({
      id: `queue_${Date.now()}_${idx}`,
      url,
      title: "Inspecting video stream...",
      thumbnailUrl: "",
      platform: url.includes("youtube.com") || url.includes("youtu.be")
        ? "youtube"
        : url.includes("vimeo")
        ? "vimeo"
        : url.includes("tiktok")
        ? "tiktok"
        : "direct",
      format: "mp4",
      resolution: "1080p / 720p",
      status: "WAITING",
      progress: 0,
    }));

    setItems((prev) => [...prev, ...newItems]);
    setUrlsInput("");

    processQueue([...items, ...newItems]);
  };

  const processQueue = async (queueList: QueueItem[]) => {
    setIsProcessing(true);

    for (const item of queueList) {
      if (item.status === "COMPLETED") continue;

      setItems((current) =>
        current.map((i) =>
          i.id === item.id ? { ...i, status: "PROCESSING", progress: 25 } : i
        )
      );

      try {
        const detectRes = await fetch("/api/detect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: item.url }),
        });

        const data = await detectRes.json();

        if (detectRes.ok && data.media) {
          const m = data.media;
          const bestQ = m.qualities?.[0];

          const cleanTitle = (m.title || "video").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 50);
          const ext = bestQ?.format || "mp4";
          const filename = `${cleanTitle}.${ext}`;

          let dlUrl: string | undefined;
          if (bestQ?.videoStreamUrl) {
            const p = new URLSearchParams({
              videoUrl: bestQ.videoStreamUrl,
              filename,
              format: ext,
              sourceUrl: item.url,
              platform: m.platform,
            });
            if (bestQ.audioStreamUrl) p.set("audioUrl", bestQ.audioStreamUrl);
            dlUrl = `/api/download/stream?${p.toString()}`;
          } else if (bestQ?.downloadUrl) {
            dlUrl = `/api/download/stream?videoUrl=${encodeURIComponent(bestQ.downloadUrl)}&filename=${encodeURIComponent(filename)}&format=${ext}`;
          }

          setItems((current) =>
            current.map((i) =>
              i.id === item.id
                ? {
                    ...i,
                    title: m.title || i.title,
                    thumbnailUrl: m.thumbnailUrl || i.thumbnailUrl,
                    platform: m.platform,
                    status: "COMPLETED",
                    progress: 100,
                    resolution: bestQ?.resolution || "1080p",
                    format: ext,
                    fileSize: bestQ?.fileSizeEstimate,
                    downloadUrl: dlUrl,
                  }
                : i
            )
          );
        } else {
          setItems((current) =>
            current.map((i) =>
              i.id === item.id
                ? {
                    ...i,
                    status: "FAILED",
                    progress: 100,
                    error: data.error || "Unable to retrieve stream.",
                  }
                : i
            )
          );
        }
      } catch {
        setItems((current) =>
          current.map((i) =>
            i.id === item.id
              ? { ...i, status: "FAILED", progress: 100, error: "Network error." }
              : i
          )
        );
      }
    }

    setIsProcessing(false);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const completedItems = items.filter((i) => i.status === "COMPLETED" && i.downloadUrl);

  const handleDownloadAll = () => {
    completedItems.forEach((item, idx) => {
      setTimeout(() => {
        if (item.downloadUrl) {
          const a = document.createElement("a");
          a.href = item.downloadUrl;
          a.download = `${item.title.replace(/[^a-zA-Z0-9_-]/g, "_")}.${item.format}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
      }, idx * 1000);
    });
  };

  // Channel & Playlist Explorer Execution
  const handleFetchExplorer = async () => {
    if (!explorerUrl.trim()) return;
    setExplorerLoading(true);
    setExplorerError(null);
    setExplorerChannel(null);
    setExplorerPlaylist(null);
    setSelectedVideoUrls([]);

    try {
      const endpoint = explorerMode === "channel" ? "/api/explorer/channel" : "/api/explorer/playlist";
      const payload = explorerMode === "channel" ? { channelUrl: explorerUrl } : { playlistUrl: explorerUrl };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setExplorerError(data.error || "Unable to inspect explorer source.");
      } else {
        if (explorerMode === "channel") {
          setExplorerChannel(data.channel);
          const allUrls = (data.channel.videos || []).map((v: ExplorerVideo) => v.url);
          setSelectedVideoUrls(allUrls);
        } else {
          setExplorerPlaylist(data.playlist);
          const allUrls = (data.playlist.videos || []).map((v: ExplorerVideo) => v.url);
          setSelectedVideoUrls(allUrls);
        }
      }
    } catch {
      setExplorerError("Connection failed while reaching explorer service.");
    } finally {
      setExplorerLoading(false);
    }
  };

  const handleToggleSelectVideo = (vUrl: string) => {
    setSelectedVideoUrls((prev) =>
      prev.includes(vUrl) ? prev.filter((u) => u !== vUrl) : [...prev, vUrl]
    );
  };

  const handleAddSelectedExplorerToQueue = () => {
    if (selectedVideoUrls.length === 0) return;
    setUrlsInput((prev) => (prev ? `${prev}\n${selectedVideoUrls.join("\n")}` : selectedVideoUrls.join("\n")));
    setExplorerMode(null);
    setExplorerChannel(null);
    setExplorerPlaylist(null);
    setSelectedVideoUrls([]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8 bg-[#F7F7F5]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E5E5E5] gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ListOrdered className="w-5 h-5 text-[#171717]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
              Batch Downloader
            </span>
          </div>
          <h1 className="text-3xl font-bold text-[#171717] tracking-tight mt-1">
            Smart Download Queue
          </h1>
          <p className="text-sm text-[#737373] mt-1">
            Paste multiple video links, or explore complete creator channels and playlists.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {completedItems.length > 0 && (
            <Button
              onClick={handleDownloadAll}
              variant="primary"
              size="md"
              className="gap-2 bg-[#15803D] hover:bg-[#166534] shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download All ({completedItems.length})</span>
            </Button>
          )}
        </div>
      </div>

      {/* Explorer Action Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#171717]">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#171717]">Channel Explorer</h4>
              <p className="text-[11px] text-[#737373]">Batch inspect creator channels & uploads</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setExplorerMode("channel");
              setExplorerUrl("");
              setExplorerError(null);
            }}
          >
            Explore Channel
          </Button>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#171717]">
              <ListVideo className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#171717]">Playlist Explorer</h4>
              <p className="text-[11px] text-[#737373]">Inspect full playlists & multi-select items</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setExplorerMode("playlist");
              setExplorerUrl("");
              setExplorerError(null);
            }}
          >
            Explore Playlist
          </Button>
        </div>
      </div>

      {/* Add Items Box */}
      <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
            Queue Video URLs (One per line)
          </label>
          <textarea
            rows={4}
            value={urlsInput}
            onChange={(e) => setUrlsInput(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=...&#10;https://www.tiktok.com/@creator/video/...&#10;https://www.instagram.com/reel/..."
            className="w-full px-3 py-2 text-xs font-mono border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#171717] bg-[#F7F7F5] resize-y"
          />
        </div>

        {error && (
          <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-lg text-xs text-[#991C1C] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-[#737373]">
            URLs are validated and streamed directly to your browser.
          </span>
          <Button
            onClick={handleAddItems}
            disabled={isProcessing}
            variant="primary"
            size="md"
            className="gap-2 shrink-0"
          >
            <Play className="w-4 h-4" />
            <span>Start Processing Queue</span>
          </Button>
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-[#737373] px-1 font-semibold uppercase tracking-wider">
          <span>Queue Items ({items.length})</span>
          {items.length > 0 && (
            <button
              onClick={() => setItems([])}
              className="text-[#991C1C] hover:underline flex items-center gap-1 normal-case"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Queue</span>
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="p-12 text-center border border-dashed border-[#E5E5E5] rounded-xl bg-[#FFFFFF] space-y-2">
            <ListOrdered className="w-8 h-8 text-[#CCCCCC] mx-auto" />
            <h3 className="text-sm font-semibold text-[#171717]">Queue is empty</h3>
            <p className="text-xs text-[#737373] max-w-sm mx-auto">
              Add links above or explore a channel to batch process multiple videos with real download buttons.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-4 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 h-10 bg-[#171717] rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <PlatformIcon platform={item.platform} size={16} />
                      )}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <h4 className="text-xs font-bold text-[#171717] truncate">{item.title}</h4>
                      <div className="flex items-center gap-2 text-[11px] text-[#737373]">
                        <PlatformIcon platform={item.platform} size={12} />
                        <span>{item.resolution}</span>
                        {item.fileSize && <span>• {item.fileSize}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    {item.status === "COMPLETED" && item.downloadUrl && (
                      <a href={item.downloadUrl} download>
                        <Button variant="secondary" size="sm" className="gap-1.5 text-xs">
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </Button>
                      </a>
                    )}
                    {item.status === "PROCESSING" && (
                      <div className="flex items-center gap-2 text-xs text-[#737373]">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Resolving...</span>
                      </div>
                    )}
                    {item.status === "FAILED" && (
                      <span className="text-xs text-[#991C1C] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Failed</span>
                      </span>
                    )}
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1.5 text-[#CCCCCC] hover:text-[#171717] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Channel / Playlist Explorer Modal */}
      {explorerMode && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl bg-[#FFFFFF] rounded-2xl border border-[#E5E5E5] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="p-5 border-b border-[#E5E5E5] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#171717]" />
                <h3 className="font-bold text-sm text-[#171717]">
                  {explorerMode === "channel" ? "Channel Video Explorer (Premium)" : "Playlist Explorer (Premium)"}
                </h3>
              </div>
              <button
                onClick={() => setExplorerMode(null)}
                className="p-1 text-[#737373] hover:text-[#171717]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 border-b border-[#E5E5E5] bg-[#F7F7F5] flex gap-2">
              <input
                type="text"
                value={explorerUrl}
                onChange={(e) => setExplorerUrl(e.target.value)}
                placeholder={
                  explorerMode === "channel"
                    ? "Paste Channel URL (e.g. https://www.youtube.com/@mkbhd)"
                    : "Paste Playlist URL (e.g. https://www.youtube.com/playlist?list=...)"
                }
                className="flex-1 px-3 py-2 text-xs border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#171717] bg-[#FFFFFF]"
              />
              <Button
                variant="primary"
                size="sm"
                onClick={handleFetchExplorer}
                disabled={explorerLoading}
                className="gap-1.5 shrink-0"
              >
                {explorerLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Fetch</span>
              </Button>
            </div>

            {explorerError && (
              <div className="m-5 p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-lg text-xs text-[#991C1C]">
                {explorerError}
              </div>
            )}

            {/* Explorer Results View */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {explorerChannel && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-[#F7F7F5] rounded-xl border border-[#E5E5E5]">
                    {explorerChannel.avatarUrl && (
                      <img
                        src={explorerChannel.avatarUrl}
                        alt={explorerChannel.channelTitle}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <h4 className="font-bold text-sm text-[#171717]">{explorerChannel.channelTitle}</h4>
                      <p className="text-xs text-[#737373]">
                        {explorerChannel.subscriberCount ? `${explorerChannel.subscriberCount} Subscribers • ` : ""}
                        {explorerChannel.videos?.length || 0} Videos Loaded
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#737373]">
                    <span>Select videos to batch download:</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedVideoUrls(explorerChannel.videos.map((v: any) => v.url))}
                        className="text-[#171717] font-semibold hover:underline"
                      >
                        Select All
                      </button>
                      <span>•</span>
                      <button
                        onClick={() => setSelectedVideoUrls([])}
                        className="text-[#737373] hover:underline"
                      >
                        Deselect All
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {explorerChannel.videos?.map((vid: any) => {
                      const isSelected = selectedVideoUrls.includes(vid.url);
                      return (
                        <div
                          key={vid.id}
                          onClick={() => handleToggleSelectVideo(vid.url)}
                          className={`p-3 rounded-lg border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                            isSelected ? "border-[#171717] bg-[#F7F7F5]" : "border-[#E5E5E5] hover:bg-[#FAFAFA]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}}
                              className="rounded border-[#E5E5E5] text-[#171717] focus:ring-0"
                            />
                            {vid.thumbnailUrl && (
                              <img
                                src={vid.thumbnailUrl}
                                alt={vid.title}
                                className="w-12 h-8 rounded object-cover shrink-0"
                              />
                            )}
                            <span className="text-xs font-medium text-[#171717] truncate">{vid.title}</span>
                          </div>
                          {vid.durationFormatted && (
                            <span className="text-[11px] text-[#737373] shrink-0 font-mono">
                              {vid.durationFormatted}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {explorerPlaylist && (
                <div className="space-y-4">
                  <div className="p-3 bg-[#F7F7F5] rounded-xl border border-[#E5E5E5]">
                    <h4 className="font-bold text-sm text-[#171717]">{explorerPlaylist.title}</h4>
                    <p className="text-xs text-[#737373]">{explorerPlaylist.videoCount} items in playlist</p>
                  </div>

                  <div className="space-y-2">
                    {explorerPlaylist.videos?.map((vid: any) => {
                      const isSelected = selectedVideoUrls.includes(vid.url);
                      return (
                        <div
                          key={vid.id}
                          onClick={() => handleToggleSelectVideo(vid.url)}
                          className={`p-3 rounded-lg border flex items-center justify-between gap-3 cursor-pointer ${
                            isSelected ? "border-[#171717] bg-[#F7F7F5]" : "border-[#E5E5E5]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}}
                              className="rounded border-[#E5E5E5] text-[#171717]"
                            />
                            <span className="text-xs font-medium text-[#171717] truncate">{vid.title}</span>
                          </div>
                          {vid.durationFormatted && (
                            <span className="text-[11px] text-[#737373] shrink-0 font-mono">
                              {vid.durationFormatted}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-[#E5E5E5] bg-[#F7F7F5] flex items-center justify-between">
              <span className="text-xs text-[#737373]">
                {selectedVideoUrls.length} videos selected
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setExplorerMode(null)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleAddSelectedExplorerToQueue}
                  disabled={selectedVideoUrls.length === 0}
                >
                  Add Selected to Batch Queue ({selectedVideoUrls.length})
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default function DownloadQueuePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-xs text-[#737373]">
          Loading Download Queue...
        </div>
      }
    >
      <DownloadQueueContent />
    </Suspense>
  );
}
