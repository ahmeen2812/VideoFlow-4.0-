"use client";

import React, { useState } from "react";
import { Clipboard, X, ArrowRight, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "../ui/Button";
import { PlatformIcon } from "../ui/PlatformIcon";

interface UniversalHeroInputProps {
  onAnalyzeUrl: (url: string) => void;
  isLoading: boolean;
}

export function UniversalHeroInput({ onAnalyzeUrl, isLoading }: UniversalHeroInputProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const getDetectedPlatform = (inputUrl: string): string | null => {
    const val = inputUrl.toLowerCase();
    if (val.includes("youtube.com") || val.includes("youtu.be")) return "youtube";
    if (val.includes("tiktok.com")) return "tiktok";
    if (val.includes("instagram.com") || val.includes("instagr.am")) return "instagram";
    if (val.includes("facebook.com") || val.includes("fb.watch") || val.includes("fb.com")) return "facebook";
    if (val.includes("twitter.com") || val.includes("x.com")) return "twitter";
    if (val.includes("reddit.com") || val.includes("redd.it")) return "reddit";
    if (val.includes("vimeo.com")) return "vimeo";
    if (val.includes("dailymotion.com") || val.includes("dai.ly")) return "dailymotion";
    if (val.includes("pinterest.com") || val.includes("pin.it")) return "pinterest";
    if (val.endsWith(".mp4") || val.endsWith(".webm") || val.endsWith(".mov") || val.endsWith(".mp3"))
      return "direct";
    return null;
  };

  const detected = getDetectedPlatform(url);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!url.trim()) {
      setError("Please paste a video link.");
      return;
    }
    try {
      new URL(url.trim());
      onAnalyzeUrl(url.trim());
    } catch {
      setError("Please enter a valid HTTP or HTTPS video link.");
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text.trim());
        setError(null);
      }
    } catch {
      setError("Unable to read clipboard. Please paste manually.");
    }
  };

  const supportedLogos = [
    { key: "youtube", name: "YouTube", sample: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    { key: "tiktok", name: "TikTok", sample: "https://www.tiktok.com/@tiktok/video/7106594312292453675" },
    { key: "instagram", name: "Instagram", sample: "https://www.instagram.com/reel/sample" },
    { key: "facebook", name: "Facebook", sample: "https://www.facebook.com/watch/?v=12345678" },
    { key: "twitter", name: "X", sample: "https://x.com/user/status/12345678" },
    { key: "reddit", name: "Reddit", sample: "https://www.reddit.com/r/videos/comments/sample" },
    { key: "vimeo", name: "Vimeo", sample: "https://vimeo.com/76979871" },
    { key: "dailymotion", name: "Dailymotion", sample: "https://www.dailymotion.com/video/x7tgad0" },
    { key: "pinterest", name: "Pinterest", sample: "https://www.pinterest.com/pin/12345" },
    { key: "direct", name: "Direct MP4", sample: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Universal URL Input Field */}
      <form onSubmit={handleSubmit} className="relative">
        <motion.div
          animate={{
            boxShadow: isFocused
              ? "0 0 0 4px rgba(23, 23, 23, 0.08), 0 4px 12px rgba(0, 0, 0, 0.05)"
              : "0 1px 3px rgba(0, 0, 0, 0.05)",
          }}
          transition={{ duration: 0.2 }}
          className="relative flex flex-col sm:flex-row items-center bg-[#FFFFFF] border-2 border-[#171717] rounded-xl p-1.5 transition-all"
        >
          {/* Detected Platform Indicator Chip */}
          {detected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#F2F2F0] rounded-lg text-xs font-semibold text-[#171717] ml-1 shrink-0"
            >
              <PlatformIcon platform={detected} size={16} />
              <span className="capitalize">{detected}</span>
            </motion.div>
          )}

          {/* Text Input */}
          <input
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Paste your video link here..."
            disabled={isLoading}
            className="w-full px-3 py-2 text-sm sm:text-base text-[#171717] placeholder-[#737373] bg-transparent focus:outline-none"
          />

          {/* Action buttons inside input */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end mt-2 sm:mt-0">
            {url && (
              <button
                type="button"
                onClick={() => setUrl("")}
                className="p-2 text-[#737373] hover:text-[#171717] transition-colors"
                title="Clear input"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handlePasteClipboard}
              className="px-2.5 py-1.5 text-xs text-[#737373] hover:text-[#171717] bg-[#F2F2F0] hover:bg-[#EAEAE7] rounded-lg transition-colors flex items-center gap-1 font-medium"
              title="Paste from clipboard"
            >
              <Clipboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Paste</span>
            </button>

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isLoading}
              className="w-full sm:w-auto text-sm font-semibold shrink-0"
            >
              Get Video
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-1.5 text-xs text-[#B91C1C] mt-2 ml-1"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </motion.div>
        )}
      </form>

      {/* Supported Platform Logos Row */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 pt-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
          Supported Sources:
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {supportedLogos.map((p) => (
            <motion.div
              key={p.key}
              whileHover={{ scale: 1.12, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="cursor-pointer p-1.5 bg-[#FFFFFF] border border-[#E5E5E5] hover:border-[#171717] rounded-lg flex items-center justify-center shadow-xs transition-colors"
              title={`Click to paste sample ${p.name} link`}
              onClick={() => setUrl(p.sample)}
            >
              <PlatformIcon platform={p.key} size={20} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
