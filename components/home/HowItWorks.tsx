import React from "react";
import { Link2, Cpu, Download } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Paste URL or Upload File",
      description: "Paste an authorised video link from supported networks or upload your own video file directly into the universal workspace.",
      icon: Link2,
    },
    {
      step: "02",
      title: "Identify & Validate Media",
      description: "Our server-side engine validates the link, inspects authentic metadata, checks platform authorization rules, and probes available streams.",
      icon: Cpu,
    },
    {
      step: "03",
      title: "Transcode & Download",
      description: "Select from available resolutions (1080p, 720p, or original) or extract an MP3 audio track, processed safely using FFmpeg.",
      icon: Download,
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 border-t border-[#E5E5E5] bg-[#F7F7F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#737373] block mb-2">
            Simple Workflow
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            How VideoFlow Operates
          </h2>
          <p className="text-sm sm:text-base text-[#737373] mt-2">
            Engineered for reliability, transparent platform policies, and uncompromising media fidelity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="p-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl relative space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded bg-[#F2F2F0] flex items-center justify-center text-[#171717]">
                    <Icon className="w-5 h-5 stroke-[1.75]" />
                  </div>
                  <span className="text-2xl font-mono font-bold text-[#D4D4D4]">
                    {s.step}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[#171717]">
                  {s.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#737373] leading-relaxed">
                  {s.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
