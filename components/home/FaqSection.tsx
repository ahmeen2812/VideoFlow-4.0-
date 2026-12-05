"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  q: string;
  a: string;
}

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      q: "Which platforms support direct video file downloads?",
      a: "Direct video links (MP4, WebM, MOV), Reddit posts containing native videos, and Dailymotion public videos provide authorized progressive media streams for direct downloading. For platforms with strict developer API terms such as YouTube, TikTok, and Instagram, VideoFlow provides authentic oEmbed metadata inspection, embed playback, and high-resolution thumbnail generation, with OAuth2 client readiness for channel creators.",
    },
    {
      q: "Does VideoFlow circumvent copyright, DRM, or platform restrictions?",
      a: "No. VideoFlow strictly respects platform Terms of Service, DMCA regulations, and copyright laws. We do not implement unauthorized scraping, DRM evasion, login-cookie extraction, or CAPTCHA bypass methods. Users must confirm they possess the legal right or authorization to process content.",
    },
    {
      q: "How long are uploaded and processed video files retained?",
      a: "By default, temporary media files and transcoded outputs are automatically scheduled for permanent deletion 60 minutes after generation. System administrators can customize this retention TTL in the Admin Settings panel.",
    },
    {
      q: "Can I convert, compress, and trim my own uploaded videos?",
      a: "Yes. The Advanced Media Tools suite allows you to upload any video file up to 500MB and perform real-time format conversion (MP4, WebM, MOV, MKV), intelligent compression with CRF quality presets, start/end trimming, aspect ratio resizing (16:9, 9:16, 1:1, 4:5), and audio track extraction.",
    },
    {
      q: "Can I connect my own platform API credentials or OAuth tokens?",
      a: "Yes. Administrators and creators can supply official developer credentials (such as YouTube Data API v3, Meta Graph API, Vimeo Developer Token, or X Developer Bearer Token) in the platform configuration to enable authenticated creator workflows.",
    },
    {
      q: "What are the usage limits for guest and registered users?",
      a: "Guest users without an account can process up to 5 media items per day. Registered users receive an expanded daily quota of 50 processing jobs, plus access to their complete Download History and Saved Files workspace.",
    },
  ];

  return (
    <section id="faq" className="py-16 md:py-24 border-t border-[#E5E5E5] bg-[#F7F7F5]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#737373] block mb-2">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Transparent Answers to Common Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-lg overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between font-medium text-sm sm:text-base text-[#171717] hover:bg-[#FBFBFA] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#737373] transition-transform duration-200 shrink-0 ml-4 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-[#737373] leading-relaxed border-t border-[#E5E5E5]/50">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
