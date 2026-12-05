import React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PlatformIcon } from "../ui/PlatformIcon";
import { Badge } from "../ui/Badge";
import { platformRegistry } from "@/lib/platforms/platform-registry";

export function PlatformGrid() {
  const platformInfos = platformRegistry.getAllPlatformInfos();

  return (
    <section id="platforms" className="py-16 md:py-24 border-t border-[#E5E5E5] bg-[#FFFFFF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#737373] block mb-2">
            Integration Directory
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Supported Media Platforms
          </h2>
          <p className="text-sm sm:text-base text-[#737373] mt-2">
            We strictly distinguish permitted authorised downloads, official metadata inspections, and creator-authenticated developer integrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {platformInfos.map((platform) => (
            <div
              key={platform.key}
              className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl hover:border-[#171717] transition-all hover:shadow-subtle flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <PlatformIcon platform={platform.key} size={24} />
                    <h3 className="font-semibold text-base text-[#171717]">
                      {platform.name}
                    </h3>
                  </div>
                  <Badge status={platform.integrationStatus} />
                </div>

                {/* Description */}
                <p className="text-xs text-[#737373] leading-relaxed">
                  {platform.description}
                </p>

                {/* Feature Checklist */}
                <ul className="space-y-1.5 pt-2 border-t border-[#E5E5E5]/60 text-xs text-[#171717]">
                  {platform.supportedFeatures.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* View platform detail page link */}
              <div className="pt-5 mt-4 border-t border-[#E5E5E5]">
                <Link
                  href={`/platforms/${platform.key}`}
                  className="text-xs font-semibold text-[#171717] hover:text-[#737373] transition-colors flex items-center justify-between group"
                >
                  <span>Integration Details & Terms</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
