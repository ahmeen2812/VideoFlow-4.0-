import React from "react";
import { ShieldCheck, Film, Layers, Gauge, Volume2, Sliders } from "lucide-react";

export function FeaturesSection() {
  const features = [
    {
      title: "Strict SSRF & Cloud Protection",
      description: "Outbound HTTP requests are filtered against internal IP ranges, RFC 1918 subnets, and cloud metadata endpoints to prevent malicious exploitation.",
      icon: ShieldCheck,
    },
    {
      title: "Safe Server-Side FFmpeg Engine",
      description: "All media conversion, trimming, and scaling operations are executed with strict argument sandboxing, preventing arbitrary shell command execution.",
      icon: Film,
    },
    {
      title: "Concurrent Batch Processing",
      description: "Queue multiple media files or direct video links simultaneously. Monitor individual progress and download completed items as a single consolidated ZIP archive.",
      icon: Layers,
    },
    {
      title: "Resumable Streaming Downloads",
      description: "Native support for HTTP 206 Partial Content and Range headers allows lightning-fast seeking and interrupted download resumption without data loss.",
      icon: Gauge,
    },
    {
      title: "Audio Track Extraction",
      description: "Extract pristine audio streams into MP3, AAC, WAV, or FLAC formats from user-owned or authorized video content with customizable bitrates.",
      icon: Volume2,
    },
    {
      title: "Comprehensive Aspect & Bitrate Control",
      description: "Resize videos to standard dimensions (16:9, 9:16, 1:1, 4:5) with letterbox padding or compress files to optimal sizes for email and mobile sharing.",
      icon: Sliders,
    },
  ];

  return (
    <section className="py-16 md:py-24 border-t border-[#E5E5E5] bg-[#FFFFFF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#737373] block mb-2">
            Engineering Excellence
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Built for High Performance & Safety
          </h2>
          <p className="text-sm sm:text-base text-[#737373] mt-2">
            Enterprise-grade video processing architecture without simulated buttons or artificial timeouts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl space-y-3"
              >
                <div className="w-9 h-9 rounded bg-[#F2F2F0] flex items-center justify-center text-[#171717]">
                  <Icon className="w-4 h-4 stroke-[2]" />
                </div>
                <h3 className="font-semibold text-sm sm:text-base text-[#171717]">
                  {feat.title}
                </h3>
                <p className="text-xs text-[#737373] leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
