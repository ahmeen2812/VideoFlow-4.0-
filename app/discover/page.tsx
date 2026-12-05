"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  TrendingUp,
  Music,
  Tv,
  Gamepad2,
  Trophy,
  Cpu,
  GraduationCap,
  Download,
  ListPlus,
  ExternalLink,
  Sparkles,
  RefreshCw,
  SlidersHorizontal,
  Check,
  RotateCcw,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { YouTubeVideoSnippet, YouTubePlaylistInfo } from "@/lib/downloader/downloader-types";

export default function DiscoverPage() {
  const [activeTab, setActiveTab] = useState<"trending" | "personalized">("trending");
  const [selectedRegion, setSelectedRegion] = useState("PK"); // Default to Pakistan
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [videos, setVideos] = useState<YouTubeVideoSnippet[]>([]);
  const [playlists, setPlaylists] = useState<YouTubePlaylistInfo[]>([]);
  const [personalizedItems, setPersonalizedItems] = useState<any[]>([]);
  const [isPersonalizedActive, setIsPersonalizedActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [addedQueueId, setAddedQueueId] = useState<string | null>(null);

  const categories = [
    { key: "all", label: "All Trending", icon: TrendingUp },
    { key: "music", label: "Music", icon: Music },
    { key: "entertainment", label: "Entertainment", icon: Tv },
    { key: "gaming", label: "Gaming", icon: Gamepad2 },
    { key: "sports", label: "Sports", icon: Trophy },
    { key: "technology", label: "Technology", icon: Cpu },
    { key: "education", label: "Education", icon: GraduationCap },
  ];

  const regions = [
    { code: "PK", name: "Pakistan (Default)" },
    { code: "US", name: "United States" },
    { code: "GB", name: "United Kingdom" },
    { code: "CA", name: "Canada" },
    { code: "AE", name: "United Arab Emirates" },
  ];

  // Load public trending
  const loadTrending = () => {
    setLoading(true);
    fetch(`/api/discover?region=${selectedRegion}&category=${selectedCategory}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.videos) setVideos(data.videos);
        if (data.popularPlaylists) setPlaylists(data.popularPlaylists);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  // Load personalized feed
  const loadPersonalized = () => {
    setLoading(true);
    fetch(`/api/discover/personalized?category=${selectedCategory}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.items) setPersonalizedItems(data.items);
        setIsPersonalizedActive(Boolean(data.isPersonalized));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (activeTab === "trending") {
      loadTrending();
    } else {
      loadPersonalized();
    }
  }, [activeTab, selectedRegion, selectedCategory]);

  const handleRefreshFeed = () => {
    setRefreshing(true);
    if (activeTab === "personalized") {
      loadPersonalized();
    } else {
      loadTrending();
    }
    setTimeout(() => setRefreshing(false), 600);
  };

  const handleResetPreferences = async () => {
    if (confirm("Reset your personalization history and interest scores?")) {
      await fetch("/api/discover/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      loadPersonalized();
    }
  };

  const handleAddToQueue = async (videoUrl: string, id: string, category?: string) => {
    // Record interaction signal
    fetch("/api/discover/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        actionType: "QUEUE_ADD",
        category,
        metadata: { videoId: id, url: videoUrl },
      }),
    }).catch(() => {});

    if (typeof window !== "undefined") {
      const existing = JSON.parse(sessionStorage.getItem("vf_queue_urls") || "[]");
      if (!existing.includes(videoUrl)) {
        existing.push(videoUrl);
        sessionStorage.setItem("vf_queue_urls", JSON.stringify(existing));
      }
    }
    setAddedQueueId(id);
    setTimeout(() => setAddedQueueId(null), 2000);
  };

  return (
    <div className="min-h-screen py-10 lg:py-16 bg-[#F7F7F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717]">
              <Compass className="w-3.5 h-3.5" />
              <span>Video Discovery & Playlists</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
              Discover Trending & Curated Media
            </h1>
            <p className="text-xs sm:text-sm text-[#737373]">
              Explore top videos, viral trends, and curated playlists. One-click queue integration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Toggle */}
            <div className="bg-[#FFFFFF] p-1 border border-[#E5E5E5] rounded-xl flex items-center text-xs font-semibold">
              <button
                onClick={() => setActiveTab("trending")}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === "trending"
                    ? "bg-[#171717] text-[#FFFFFF]"
                    : "text-[#737373] hover:text-[#171717]"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Trending (PK)</span>
              </button>
              <button
                onClick={() => setActiveTab("personalized")}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === "personalized"
                    ? "bg-[#171717] text-[#FFFFFF]"
                    : "text-[#737373] hover:text-[#171717]"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>For You</span>
              </button>
            </div>

            {/* Region Selector (when in trending mode) */}
            {activeTab === "trending" && (
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="px-3 py-2 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs font-medium text-[#171717] focus:outline-none"
              >
                {regions.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.name}
                  </option>
                ))}
              </select>
            )}

            {/* Refresh Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshFeed}
              disabled={refreshing}
              className="gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </Button>

            {activeTab === "personalized" && isPersonalizedActive && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetPreferences}
                title="Reset interests"
                className="gap-1.5 text-xs text-[#737373]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all border ${
                  isSelected
                    ? "border-[#171717] bg-[#171717] text-[#FFFFFF] shadow-sm"
                    : "border-[#E5E5E5] bg-[#FFFFFF] text-[#737373] hover:text-[#171717] hover:border-[#CCCCCC]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-4 space-y-3 animate-pulse"
              >
                <div className="aspect-video bg-[#EAEAE8] rounded-xl" />
                <div className="h-4 bg-[#EAEAE8] rounded w-3/4" />
                <div className="h-3 bg-[#EAEAE8] rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {/* Video Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {(activeTab === "personalized" ? personalizedItems : videos).map((v) => {
                const isAdded = addedQueueId === v.id;
                return (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="bg-[#FFFFFF] border border-[#E5E5E5] hover:border-[#CCCCCC] rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group transition-shadow"
                  >
                    <div>
                      {/* Thumbnail with overlay duration */}
                      <div className="relative aspect-video bg-[#171717] overflow-hidden">
                        {(v.thumbnail || v.thumbnailUrl) ? (
                          <img
                            src={v.thumbnail || v.thumbnailUrl}
                            alt={v.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#737373] text-xs">
                            No Preview Available
                          </div>
                        )}
                        {v.duration && (
                          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                            {v.duration}
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-4 space-y-1.5">
                        <h3 className="font-semibold text-xs sm:text-sm text-[#171717] line-clamp-2 leading-snug">
                          {v.title}
                        </h3>
                        <p className="text-xs text-[#737373] truncate">
                          {v.channelTitle || v.author || "Creator"}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="p-4 pt-0 border-t border-[#F2F2F0] mt-3 flex items-center gap-2">
                      <Link href={`/?url=${encodeURIComponent(v.url)}`} className="flex-1">
                        <Button variant="primary" size="sm" className="w-full gap-1.5 text-xs">
                          <Download className="w-3.5 h-3.5" />
                          <span>Inspect & Save</span>
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddToQueue(v.url, v.id, v.category)}
                        title="Add to Smart Queue"
                        className={`px-2.5 transition-colors ${isAdded ? "border-emerald-600 text-emerald-600 bg-emerald-50" : ""}`}
                      >
                        {isAdded ? <Check className="w-3.5 h-3.5" /> : <ListPlus className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Popular Playlists Section (in trending mode) */}
            {activeTab === "trending" && playlists.length > 0 && (
              <div className="space-y-6 pt-6 border-t border-[#E5E5E5]">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#171717]">Curated Playlists & Mixes</h2>
                    <p className="text-xs text-[#737373]">
                      Batch-explore complete playlists and collections.
                    </p>
                  </div>
                  <Link href="/queue">
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                      <span>Open Batch Queue</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {playlists.map((pl) => (
                    <div
                      key={pl.id}
                      className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-5 space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="aspect-video bg-[#171717] rounded-xl overflow-hidden relative">
                          {(pl.thumbnail || (pl as any).thumbnailUrl) && (
                            <img
                              src={pl.thumbnail || (pl as any).thumbnailUrl}
                              alt={pl.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                          <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] text-white font-bold">
                            {pl.videoCount} Videos
                          </div>
                        </div>
                        <h4 className="font-bold text-sm text-[#171717] line-clamp-1">{pl.title}</h4>
                        <p className="text-xs text-[#737373]">{pl.channelTitle}</p>
                      </div>

                      <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between">
                        <Link href={`/?url=${encodeURIComponent(pl.url)}`} className="w-full">
                          <Button variant="secondary" size="sm" className="w-full text-xs">
                            Explore Playlist
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
