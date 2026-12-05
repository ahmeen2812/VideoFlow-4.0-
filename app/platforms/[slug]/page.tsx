import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { platformRegistry } from "@/lib/platforms/platform-registry";
import { PlatformIcon } from "@/components/ui/PlatformIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Check, ShieldAlert, ExternalLink, ArrowLeft, ArrowRight } from "lucide-react";

export function generateStaticParams() {
  const platforms = platformRegistry.getAllPlatformInfos();
  return platforms.map((p) => ({ slug: p.key }));
}

export default function PlatformDetailPage({ params }: { params: { slug: string } }) {
  const adapter = platformRegistry.getAdapter(params.slug);

  if (!adapter) {
    notFound();
  }

  const info = adapter.getInfo();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      {/* Back button */}
      <div>
        <Link
          href="/#platforms"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#737373] hover:text-[#171717] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Supported Platforms</span>
        </Link>
      </div>

      {/* Main Platform Header */}
      <div className="p-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg bg-[#F7F7F5] border border-[#E5E5E5] flex items-center justify-center">
              <PlatformIcon platform={info.key} size={32} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
                {info.name} Integration Guide
              </h1>
              <p className="text-xs sm:text-sm text-[#737373] mt-1">
                Official protocol status, permitted operations, and compliance policies.
              </p>
            </div>
          </div>

          <Badge status={info.integrationStatus} className="self-start sm:self-auto py-1 px-3 text-xs" />
        </div>

        <p className="text-sm text-[#171717] leading-relaxed pt-2 border-t border-[#E5E5E5]">
          {info.description}
        </p>

        {/* Feature status list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {info.supportedFeatures.map((feat) => (
            <div key={feat} className="flex items-center gap-2 text-xs font-medium text-[#171717]">
              <Check className="w-4 h-4 text-[#15803D] shrink-0" />
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Technical & Legal Capabilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#171717]">
            Permitted Functionality
          </h2>
          <p className="text-xs text-[#737373] leading-relaxed">
            {info.integrationStatus === "FULLY_SUPPORTED"
              ? "This platform provides direct, authorized progressive video files. Users with legal ownership or distribution rights can retrieve, transcode, and download media directly."
              : "This platform provides public oEmbed metadata inspection, embedded video playback, and high-resolution thumbnail generation. Direct media extraction requires connecting authorized creator credentials."}
          </p>
          <div className="pt-2">
            <a
              href={info.officialDocUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] underline hover:text-[#737373]"
            >
              <span>View Official {info.name} Developer Documentation</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#171717] flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#B45309]" />
            <span>Compliance & Terms Policy</span>
          </h2>
          <p className="text-xs text-[#737373] leading-relaxed">
            VideoFlow does not implement unauthorized scraping, DRM evasion, or private token harvesting. All integrations strictly adhere to the {info.name} Developer Terms of Service and Digital Millennium Copyright Act (DMCA).
          </p>
        </div>
      </div>

      {/* Quick Test Callout */}
      <div className="p-8 bg-[#171717] text-[#FFFFFF] rounded-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-lg font-bold">Ready to inspect a {info.name} link?</h3>
          <p className="text-xs text-[#A3A3A3]">
            Paste any supported URL into our universal engine on the homepage.
          </p>
        </div>
        <Link href="/">
          <Button variant="secondary" size="md" className="gap-2 shrink-0">
            <span>Try {info.name} Downloader</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
