import React from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { PlatformIcon } from "../ui/PlatformIcon";
import { Heart, ExternalLink } from "lucide-react";

export function Footer() {
  const platformLinks = [
    { name: "YouTube Downloader", href: "/youtube-downloader", slug: "youtube" },
    { name: "YouTube Shorts", href: "/youtube-shorts-downloader", slug: "youtube" },
    { name: "Instagram Downloader", href: "/instagram-downloader", slug: "instagram" },
    { name: "Instagram Reels", href: "/instagram-reels-downloader", slug: "instagram" },
    { name: "TikTok Downloader", href: "/tiktok-downloader", slug: "tiktok" },
    { name: "Facebook Video", href: "/facebook-video-downloader", slug: "facebook" },
    { name: "Facebook Reels", href: "/facebook-reels-downloader", slug: "facebook" },
    { name: "X (Twitter) Video", href: "/x-video-downloader", slug: "twitter" },
    { name: "Reddit Video (Audio)", href: "/reddit-video-downloader", slug: "reddit" },
    { name: "Pinterest Video", href: "/pinterest-video-downloader", slug: "pinterest" },
    { name: "Vimeo 4K Downloader", href: "/vimeo-downloader", slug: "vimeo" },
    { name: "Dailymotion HD", href: "/dailymotion-downloader", slug: "dailymotion" },
  ];

  return (
    <footer className="border-t border-[#E5E5E5] bg-[#FFFFFF] text-[#171717]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Col 1: Brand & Brivya Solutions */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-[#171717] flex items-center justify-center text-[#FFFFFF] font-bold text-sm">
                VF
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-base text-[#171717] tracking-tight leading-none">
                  VideoFlow
                </span>
                <span className="text-[10px] text-[#737373] tracking-wider uppercase font-medium">
                  by Brivya Solutions
                </span>
              </div>
            </div>

            <p className="text-xs text-[#737373] leading-relaxed max-w-sm">
              Universal link-based video downloader and creator intelligence platform. Inspect and download authorised media directly to your device with zero permanent server storage.
            </p>

            <div className="pt-2 text-xs text-[#737373] space-y-1">
              <p>
                VideoFlow is a product of{" "}
                <a
                  href={siteConfig.company.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#171717] underline hover:text-black transition-colors"
                >
                  {siteConfig.company.name}
                </a>
                .
              </p>
              <p>
                CEO &amp; Founder:{" "}
                <Link
                  href="/leadership/ahmed-touqeer-raan"
                  className="text-[#171717] font-medium underline hover:text-black transition-colors"
                >
                  {siteConfig.founder.name}
                </Link>{" "}
                <span className="text-[#737373]">({siteConfig.founder.title})</span>
              </p>
            </div>

            {/* Social profiles (only if configured) */}
            <div className="pt-2 flex items-center gap-3 text-xs text-[#737373]">
              {siteConfig.socials.github && (
                <a href={siteConfig.socials.github} target="_blank" rel="noopener noreferrer" className="hover:text-[#171717]">
                  GitHub
                </a>
              )}
              {siteConfig.socials.linkedin && (
                <a href={siteConfig.socials.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[#171717]">
                  LinkedIn
                </a>
              )}
              {siteConfig.socials.x && (
                <a href={siteConfig.socials.x} target="_blank" rel="noopener noreferrer" className="hover:text-[#171717]">
                  X (Twitter)
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Platform Guides & Landing Pages */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#171717] mb-4">
              Supported Platforms
            </h4>
            <ul className="space-y-2 text-xs text-[#737373]">
              {platformLinks.slice(0, 6).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#171717] transition-colors flex items-center gap-1.5">
                    <PlatformIcon platform={item.slug} size={12} />
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: More Platforms */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#171717] mb-4">
              More Networks
            </h4>
            <ul className="space-y-2 text-xs text-[#737373]">
              {platformLinks.slice(6).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#171717] transition-colors flex items-center gap-1.5">
                    <PlatformIcon platform={item.slug} size={12} />
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Platform & Legal Navigation */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#171717] mb-4">
              Product & Company
            </h4>
            <ul className="space-y-2 text-xs text-[#737373]">
              <li>
                <Link href="/pricing" className="hover:text-[#171717] transition-colors font-medium text-[#171717]">
                  Pricing & Plans
                </Link>
              </li>
              <li>
                <Link href="/discover" className="hover:text-[#171717] transition-colors">
                  Discover Trending
                </Link>
              </li>
              <li>
                <Link href="/queue" className="hover:text-[#171717] transition-colors">
                  Download Queue
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#171717] transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-[#171717] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#171717] transition-colors">
                  About Brivya Solutions
                </Link>
              </li>
              <li>
                <Link href="/leadership/ahmed-touqeer-raan" className="hover:text-[#171717] transition-colors font-medium text-[#171717]">
                  CEO — Ahmed Touqeer Raan
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#171717] transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#171717] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#171717] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#171717] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/copyright" className="hover:text-[#171717] transition-colors">
                  Copyright & DMCA
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#E5E5E5] flex flex-col sm:flex-row items-center justify-between text-xs text-[#737373] gap-4">
          <p>© {new Date().getFullYear()} VideoFlow. Developed by Brivya Solutions. All rights reserved.</p>
          <p className="max-w-xl text-center sm:text-right">
            VideoFlow is an independent technical media utility. All trademarks belong to their respective copyright owners. Zero media files are permanently hosted or stored on our servers.
          </p>
        </div>
      </div>
    </footer>
  );
}
