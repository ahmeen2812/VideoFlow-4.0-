import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";
import { getFaqJsonLd } from "@/lib/seo/structured-data";
import { HelpCircle, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) | VideoFlow",
  description:
    "Everything you need to know about VideoFlow: supported platforms, audio/video resolutions, browser downloading, subscriptions, and copyright policies.",
  alternates: { canonical: `${siteConfig.app.url}/faq` },
};

export default function FaqPage() {
  const faqs = [
    {
      question: "Is VideoFlow free to use?",
      answer:
        "Yes! VideoFlow is 100% free for individual video downloads. You can paste public video links from YouTube, TikTok, Instagram, Facebook, X, Reddit, Vimeo, Dailymotion, and Pinterest, select your desired resolution, and download files directly to your device.",
    },
    {
      question: "Are videos permanently stored on your servers?",
      answer:
        "Never. VideoFlow uses zero permanent server storage. All media is proxied or transmuxed in-memory and delivered directly as a binary stream to your browser's native download manager.",
    },
    {
      question: "Can I download YouTube videos in 1080p and 4K with audio?",
      answer:
        "Yes! YouTube serves 1080p and 4K as separate video and audio streams (DASH). VideoFlow automatically merges them in-memory using FFmpeg and streams the unified MP4 directly to your browser.",
    },
    {
      question: "Why do Reddit videos usually download without sound on other websites?",
      answer:
        "Reddit separates video and audio tracks. VideoFlow identifies both streams, transmuxes them on-the-fly, and delivers a single complete MP4 with synchronized audio.",
    },
    {
      question: "Can I download videos from private accounts or password-protected links?",
      answer:
        "No. VideoFlow strictly adheres to platform terms of service and content privacy. Videos from private accounts, password-protected posts, or DRM-encrypted streams cannot be bypassed or downloaded.",
    },
    {
      question: "What is the difference between Free, Pro, and Studio plans?",
      answer:
        "The Free plan supports individual link downloads with a daily quota. Pro and Studio plans offer multi-URL batch queues, Channel Explorer, Playlist Explorer, higher concurrency, and priority processing.",
    },
    {
      question: "Does VideoFlow have advertisements, popups, or redirects?",
      answer:
        "No. VideoFlow features a clean, monochromatic SaaS aesthetic with zero intrusive popups, zero fake download buttons, and zero malicious redirects.",
    },
    {
      question: "Can I extract only the audio (MP3) from a video?",
      answer:
        "Yes! For all supported platforms, VideoFlow allows you to extract the audio track as an MP3 file (up to 320 kbps).",
    },
    {
      question: "Who develops VideoFlow?",
      answer:
        "VideoFlow is developed and maintained by Brivya Solutions (https://www.brivyasols.live/), founded by CEO Ahmed Touqeer Raan (https://www.brivyasols.live/leadership/ahmed-touqeer-raan).",
    },
  ];

  const faqJsonLd = getFaqJsonLd(faqs);

  return (
    <div className="min-h-screen py-12 lg:py-20 bg-[#F7F7F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717]">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Questions & Answers</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717]">
            Frequently Asked Questions
          </h1>
          <p className="text-base sm:text-lg text-[#737373] leading-relaxed">
            Find answers to common questions about video downloading, supported resolutions, audio extraction, and account features.
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-4">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group border border-[#E5E5E5] rounded-xl p-4 sm:p-5 [&_summary::-webkit-details-marker]:none cursor-pointer"
            >
              <summary className="flex items-center justify-between font-bold text-sm text-[#171717]">
                <span>{faq.question}</span>
                <span className="transition group-open:rotate-180 text-xs">▼</span>
              </summary>
              <p className="mt-3 text-xs sm:text-sm text-[#737373] leading-relaxed border-t border-[#E5E5E5] pt-3">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
