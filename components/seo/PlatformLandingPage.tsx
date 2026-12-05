"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Download,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Globe,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";
import { UniversalHeroInput } from "@/components/downloader/UniversalHeroInput";
import { DownloadResultCard } from "@/components/downloader/DownloadResultCard";
import { PlatformIcon } from "@/components/ui/PlatformIcon";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/config/site";

export interface PlatformLandingPageProps {
  platformName: string;
  platformKey: string;
  pageTitle: string;
  badgeText: string;
  h1Title: string;
  metaDescription: string;
  inputPlaceholder: string;
  exampleUrl: string;
  maxQuality: string;
  audioExtraction: boolean;
  supportedFormats: string[];
  steps: { step: number; title: string; description: string }[];
  features: { title: string; description: string }[];
  restrictions: string[];
  faqs: { question: string; answer: string }[];
  relatedPlatforms: { name: string; href: string; slug: string }[];
  breadcrumbs: { name: string; url: string }[];
}

export function PlatformLandingPage({
  platformName,
  platformKey,
  badgeText,
  h1Title,
  metaDescription,
  inputPlaceholder,
  exampleUrl,
  maxQuality,
  audioExtraction,
  supportedFormats,
  steps,
  features,
  restrictions,
  faqs,
  relatedPlatforms,
  breadcrumbs,
}: PlatformLandingPageProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (url: string) => {
    setAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Unable to retrieve video information. Please verify the URL.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network or server connection issue. Please check your internet connection.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen py-10 lg:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#737373]">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.url}>
              {idx > 0 && <span>/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="text-[#171717] font-medium">{crumb.name}</span>
              ) : (
                <Link href={crumb.url} className="hover:text-[#171717] transition-colors">
                  {crumb.name}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717]">
            <PlatformIcon platform={platformKey} size={14} />
            <span>{badgeText}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717] max-w-3xl mx-auto leading-tight">
            {h1Title}
          </h1>
          <p className="text-base sm:text-lg text-[#737373] max-w-2xl mx-auto leading-relaxed">
            {metaDescription}
          </p>
        </motion.div>

        {/* Input Box */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 sm:p-6 shadow-sm">
          <UniversalHeroInput onAnalyzeUrl={handleAnalyze} isLoading={analyzing} />

          <div className="mt-3 flex items-center justify-between text-xs text-[#737373] px-1">
            <span>Example: <code className="text-[#171717] bg-[#F7F7F5] px-1.5 py-0.5 rounded">{exampleUrl}</code></span>
            <span className="hidden sm:inline">Up to {maxQuality} • MP3 Audio</span>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-xs rounded-lg flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {result?.media && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <DownloadResultCard
                media={result.media}
                onReset={() => setResult(null)}
                onAddToQueue={() => {
                  window.location.href = `/queue?prefill=${encodeURIComponent(result.media.sourceUrl || "")}`;
                }}
              />
            </motion.div>
          )}
        </div>

        {/* Quick Capabilities Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-lg p-4 text-center">
            <span className="text-xs text-[#737373] block mb-1">Max Resolution</span>
            <span className="text-lg font-bold text-[#171717]">{maxQuality}</span>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-lg p-4 text-center">
            <span className="text-xs text-[#737373] block mb-1">Audio Track</span>
            <span className="text-lg font-bold text-[#171717]">
              {audioExtraction ? "MP3 320kbps" : "Included"}
            </span>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-lg p-4 text-center">
            <span className="text-xs text-[#737373] block mb-1">Device Support</span>
            <span className="text-lg font-bold text-[#171717]">PC, Mac, Mobile</span>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-lg p-4 text-center">
            <span className="text-xs text-[#737373] block mb-1">Permanent Storage</span>
            <span className="text-lg font-bold text-[#171717]">Zero Disk (Stream)</span>
          </div>
        </div>

        {/* Step by step guide */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-4">
            <Zap className="w-5 h-5 text-[#171717]" />
            <h2 className="text-xl font-bold text-[#171717]">
              How to Download {platformName} Videos in 4 Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((st) => (
              <div key={st.step} className="space-y-2">
                <div className="w-8 h-8 rounded-full bg-[#171717] text-[#FFFFFF] text-sm font-bold flex items-center justify-center">
                  {st.step}
                </div>
                <h3 className="font-semibold text-sm text-[#171717]">{st.title}</h3>
                <p className="text-xs text-[#737373] leading-relaxed">{st.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed features & restrictions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#171717]">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <h3>Supported Features & Formats</h3>
            </div>
            <ul className="space-y-2 text-xs text-[#737373]">
              {features.map((f, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-semibold text-[#171717]">{f.title}:</span>
                  <span>{f.description}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 text-xs text-[#737373] border-t border-[#E5E5E5]">
              Formats: {supportedFormats.join(", ")}
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#171717]">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <h3>Compliance & Content Guidelines</h3>
            </div>
            <ul className="space-y-2 text-xs text-[#737373]">
              {restrictions.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#171717] font-medium">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 text-xs text-[#737373] border-t border-[#E5E5E5]">
              VideoFlow operates strictly under DMCA fair-use guidelines and developer platform policies.
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-4">
            <HelpCircle className="w-5 h-5 text-[#171717]" />
            <h2 className="text-xl font-bold text-[#171717]">
              Frequently Asked Questions About {platformName} Downloads
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <details
                key={i}
                className="group border border-[#E5E5E5] rounded-lg p-4 [&_summary::-webkit-details-marker]:none cursor-pointer"
              >
                <summary className="flex items-center justify-between font-semibold text-sm text-[#171717]">
                  <span>{faq.question}</span>
                  <span className="transition group-open:rotate-180 text-xs">▼</span>
                </summary>
                <p className="mt-3 text-xs text-[#737373] leading-relaxed border-t border-[#E5E5E5] pt-3">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* Related Platform Explorers */}
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#171717]">Explore Other Supported Platforms</h3>
          <div className="flex flex-wrap gap-2">
            {relatedPlatforms.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-[#F7F7F5] text-xs font-medium text-[#171717] hover:bg-[#EAEAE8] transition-colors"
              >
                <PlatformIcon platform={p.slug} size={14} />
                <span>{p.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Brivia Solutions Guarantee */}
        <div className="text-center py-6 border-t border-[#E5E5E5] text-xs text-[#737373] space-y-1">
          <p>
            {platformName} Downloader is developed and maintained by{" "}
            <a
              href={siteConfig.company.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#171717] font-semibold underline underline-offset-2"
            >
              {siteConfig.company.name}
            </a>
            .
          </p>
          <p>
            Zero redirects • Zero permanent server storage • Direct browser download delivery.
          </p>
        </div>
      </div>
    </div>
  );
}
