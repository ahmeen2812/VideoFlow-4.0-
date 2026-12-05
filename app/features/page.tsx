import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import {
  Zap,
  Shield,
  Layers,
  Radio,
  ListOrdered,
  Sparkles,
  ArrowRight,
  HardDriveDownload,
  FolderArchive,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Platform Features — Universal Video Downloader & Queue | VideoFlow",
  description:
    "Explore VideoFlow features: universal link detection, 4K streaming, channel explorer, playlist batch queue, and zero disk storage.",
  alternates: { canonical: `${siteConfig.app.url}/features` },
};

export default function FeaturesPage() {
  const featureList = [
    {
      icon: Zap,
      title: "Universal Link Detection",
      desc: "Instant identification across YouTube, TikTok, Instagram, Facebook, X, Reddit, Vimeo, Dailymotion, and direct media URLs.",
    },
    {
      icon: HardDriveDownload,
      title: "Zero Permanent Server Storage",
      desc: "All downloads stream in real-time straight to your browser. Your media is never stored or cached on our server hard drives.",
    },
    {
      icon: Layers,
      title: "In-Memory Transmuxing",
      desc: "Separated DASH video and audio tracks (e.g. YouTube 1080p, Reddit videos) are automatically merged into clean MP4s on-the-fly.",
    },
    {
      icon: ListOrdered,
      title: "Smart Download Queue",
      desc: "Paste multiple URLs simultaneously to build an efficient batch queue. Monitor live progress and download items individually or as a ZIP.",
    },
    {
      icon: FolderArchive,
      title: "One-Click ZIP Packaging",
      desc: "Package completed batch downloads into an uncompressed, structured ZIP file for fast single-click local downloading.",
    },
    {
      icon: Compass,
      title: "Regional Video Discovery",
      desc: "Explore trending videos, popular playlists, and category feeds curated specifically for Pakistan (PK) and global audiences.",
    },
    {
      icon: Radio,
      title: "Channel & Creator Intelligence",
      desc: "Inspect channel subscriber statistics, verified badges, recent uploads, and channel playlists directly from any video URL.",
    },
    {
      icon: Shield,
      title: "Hardened SSRF Security",
      desc: "Server-side DNS validation blocks private IP ranges, cloud metadata services, and internal intranet spoofing attacks.",
    },
  ];

  return (
    <div className="min-h-screen py-12 lg:py-20 bg-[#F7F7F5]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Product Capabilities</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717]">
            Enterprise-Grade Media Extraction Features
          </h1>
          <p className="text-base sm:text-lg text-[#737373] leading-relaxed">
            Everything you need to inspect, queue, and download high-resolution multimedia content without deceptive ads or server storage.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featureList.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#F7F7F5] flex items-center justify-center text-[#171717]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#171717]">{f.title}</h3>
                <p className="text-xs sm:text-sm text-[#737373] leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold text-[#171717]">Experience VideoFlow in Action</h2>
          <p className="text-sm text-[#737373] max-w-xl mx-auto">
            Try the universal downloader now or explore our flexible Pro & Studio plans for high-throughput batching.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Link href="/">
              <Button variant="primary" size="md">
                Launch Downloader
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" size="md">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
