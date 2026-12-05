import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { Copy, Link2, Sliders, Download, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "How It Works — Step-by-Step Video Downloading Guide | VideoFlow",
  description:
    "Learn how VideoFlow inspects media links, validates stream availability, muxes DASH audio/video in-memory, and delivers downloads directly to your device.",
  alternates: { canonical: `${siteConfig.app.url}/how-it-works` },
};

export default function HowItWorksPage() {
  const steps = [
    {
      num: "01",
      icon: Copy,
      title: "Copy the Video Link",
      desc: "Find the video, reel, or short on YouTube, Instagram, TikTok, Facebook, X, Reddit, Vimeo, or Dailymotion. Click Share and copy the link to your clipboard.",
    },
    {
      num: "02",
      icon: Link2,
      title: "Paste into Universal Input",
      desc: "Paste the URL into the VideoFlow universal link bar. Our SSRF security layer validates the target and identifies the source network instantly.",
    },
    {
      num: "03",
      icon: Sliders,
      title: "Inspect Qualities & Format",
      desc: "VideoFlow checks real stream availability and displays genuine resolutions—from 4K Ultra HD and 1080p to MP3 audio with accurate file sizes.",
    },
    {
      num: "04",
      icon: Download,
      title: "Direct Browser Delivery",
      desc: "Click Download. The media streams directly to your browser download manager using zero permanent disk storage on our servers.",
    },
  ];

  return (
    <div className="min-h-screen py-12 lg:py-20 bg-[#F7F7F5]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717]">
            <span>Workflow & Technology</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717]">
            How VideoFlow Works
          </h1>
          <p className="text-base sm:text-lg text-[#737373] leading-relaxed">
            Understanding the architecture behind clean, zero-disk media extraction and direct browser downloading.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {steps.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.num}
                className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-4 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#737373] tracking-widest">{st.num}</span>
                  <div className="w-8 h-8 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#171717]">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-[#171717]">{st.title}</h3>
                <p className="text-xs sm:text-sm text-[#737373] leading-relaxed">{st.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Technology Behind VideoFlow */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-bold text-[#171717]">The Technology Under the Hood</h2>

          <div className="space-y-4 text-xs sm:text-sm text-[#737373] leading-relaxed">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#171717]">In-Memory FFmpeg Pipe Muxing:</strong> YouTube and Reddit deliver 1080p video and audio as separate streams. When a user requests a merged file, VideoFlow spawns FFmpeg in-memory and pipes the output stream directly into the HTTP response.
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#171717]">HTTP Range Request Forwarding:</strong> For progressive video files, VideoFlow forwards HTTP Range headers (status code 206), enabling video seeking and resuming interrupted downloads.
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#171717]">Server-Side Request Forgery (SSRF) Defense:</strong> Before making any upstream requests, incoming URLs undergo strict DNS resolution checks, blocking loopback IPs (127.0.0.1), private subnets (RFC 1918), and cloud metadata endpoints (169.254.169.254).
              </div>
            </div>
          </div>
        </div>

        {/* Call to action */}
        <div className="p-8 bg-[#171717] text-[#FFFFFF] rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-xl font-bold">Ready to download your first video?</h3>
            <p className="text-xs text-[#A3A3A3]">No software to install. 100% free online utility.</p>
          </div>
          <Link href="/">
            <Button variant="secondary" size="md" className="gap-2 shrink-0">
              <span>Go to Downloader</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
