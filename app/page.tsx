"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { UniversalHeroInput } from "@/components/downloader/UniversalHeroInput";
import { DownloadResultCard } from "@/components/downloader/DownloadResultCard";
import { PlatformGrid } from "@/components/home/PlatformGrid";
import { HowItWorks } from "@/components/home/HowItWorks";
import { FaqSection } from "@/components/home/FaqSection";
import { UnifiedMediaDetails, YouTubeVideoSnippet, YouTubePlaylistInfo } from "@/lib/downloader/downloader-types";
import { AlertCircle, TrendingUp, ListPlus, Download, ArrowRight, Eye } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { motion, AnimatePresence } from "framer-motion";

function HomePageContent() {
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [media, setMedia] = useState<UnifiedMediaDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Discover & Popular preview states
  const [popularVideos, setPopularVideos] = useState<YouTubeVideoSnippet[]>([]);
  const [popularPlaylists, setPopularPlaylists] = useState<YouTubePlaylistInfo[]>([]);

  useEffect(() => {
    // Fetch popular trending videos preview (Pakistan PK default)
    fetch("/api/discover?region=PK&category=all")
      .then((res) => res.json())
      .then((data) => {
        if (data.videos) setPopularVideos(data.videos.slice(0, 6));
        if (data.popularPlaylists) setPopularPlaylists(data.popularPlaylists);
      })
      .catch(() => {});

    // Check if URL passed in search query
    const queryUrl = searchParams.get("url");
    if (queryUrl) {
      handleAnalyzeUrl(queryUrl);
    }
  }, [searchParams]);

  const handleAnalyzeUrl = async (url: string) => {
    setIsLoading(true);
    setError(null);
    setMedia(null);

    try {
      const res = await fetch("/api/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze URL.");
      }

      setMedia(data.media);
      window.scrollTo({ top: 380, behavior: "smooth" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error inspecting video link.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToQueue = (item: UnifiedMediaDetails) => {
    if (typeof window !== "undefined") {
      const existing = JSON.parse(sessionStorage.getItem("vf_queue_urls") || "[]");
      if (!existing.includes(item.sourceUrl)) {
        existing.push(item.sourceUrl);
        sessionStorage.setItem("vf_queue_urls", JSON.stringify(existing));
      }
    }
  };

  const formatViews = (views?: string) => {
    if (!views) return null;
    const n = parseInt(views, 10);
    if (isNaN(n)) return views;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toLocaleString();
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="pt-16 pb-20 md:pt-24 md:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl mx-auto space-y-4 mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#FFFFFF] border border-[#E5E5E5] rounded-full text-xs font-semibold text-[#171717] shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
            VideoFlow 4.0 — Engineered by Brivya Solutions
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#171717] leading-[1.1]">
            Download Any Video. Simply.
          </h1>

          <p className="text-base sm:text-lg text-[#737373] max-w-2xl mx-auto leading-relaxed">
            Copy a video link from YouTube, Instagram, TikTok, Facebook, X, Reddit, or Vimeo, paste it below, and download the actual video directly to your computer.
          </p>
        </motion.div>

        {/* Universal Input */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <UniversalHeroInput onAnalyzeUrl={handleAnalyzeUrl} isLoading={isLoading} />
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto mt-6 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-lg text-xs sm:text-sm text-[#991C1C] flex items-center gap-2 text-left"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Live Download Result Card */}
        <AnimatePresence>
          {media && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 12 }}
              transition={{ duration: 0.25 }}
              className="mt-12 text-left"
            >
              <DownloadResultCard
                media={media}
                onReset={() => setMedia(null)}
                onAddToQueue={handleAddToQueue}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Popular Videos Section */}
      {popularVideos.length > 0 && (
        <section className="py-16 border-t border-[#E5E5E5] bg-[#FFFFFF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#15803D]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
                    Trending In Region (PK)
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-[#171717] tracking-tight mt-1">
                  Popular Videos Ready for Download
                </h2>
              </div>

              <Link href="/discover">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <span>Explore All Categories</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularVideos.map((vid) => (
                <motion.div
                  key={vid.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl overflow-hidden shadow-subtle hover:border-[#171717] transition-all flex flex-col justify-between group p-4 space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="relative aspect-video bg-[#F2F2F0] rounded-lg overflow-hidden">
                      <img
                        src={vid.thumbnail}
                        alt={vid.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <h3 className="font-semibold text-xs sm:text-sm text-[#171717] line-clamp-2 leading-snug group-hover:underline">
                      {vid.title}
                    </h3>
                    <p className="text-xs text-[#737373] truncate">{vid.channelTitle}</p>
                    {vid.views && (
                      <span className="text-[11px] text-[#737373] flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {formatViews(vid.views)} views
                      </span>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#E5E5E5] flex items-center gap-2">
                    <button
                      onClick={() => handleAnalyzeUrl(vid.url)}
                      className="flex-1"
                    >
                      <Button variant="primary" size="sm" className="w-full text-xs gap-1.5">
                        <Download className="w-3.5 h-3.5" />
                        <span>Inspect & Download</span>
                      </Button>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular Playlists Section */}
      {popularPlaylists.length > 0 && (
        <section className="py-16 border-t border-[#E5E5E5] bg-[#F7F7F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#737373] block mb-1">
                  Playlist Queue Support
                </span>
                <h2 className="text-2xl font-bold text-[#171717] tracking-tight">
                  Featured Channel Playlists
                </h2>
              </div>

              <Link href="/queue">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <span>Open Smart Queue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {popularPlaylists.map((pl) => (
                <div
                  key={pl.id}
                  className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl overflow-hidden shadow-subtle p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-video bg-[#F2F2F0] rounded-lg overflow-hidden">
                      <img src={pl.thumbnail} alt={pl.title} className="w-full h-full object-cover" />
                      <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 text-white rounded text-[10px] font-mono">
                        {pl.videoCount} Videos
                      </div>
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-[#171717] line-clamp-1">{pl.title}</h3>
                      <p className="text-xs text-[#737373]">{pl.channelTitle}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E5E5E5]">
                    <Link href={`/queue?playlistUrl=${encodeURIComponent(pl.url)}`}>
                      <Button variant="primary" size="sm" className="w-full gap-1.5 text-xs">
                        <ListPlus className="w-3.5 h-3.5" />
                        <span>Add Playlist to Queue</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Supported Platforms Directory */}
      <PlatformGrid />

      {/* How it Works */}
      <HowItWorks />

      {/* FAQ Section */}
      <FaqSection />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7F5]" />}>
      <HomePageContent />
    </Suspense>
  );
}
