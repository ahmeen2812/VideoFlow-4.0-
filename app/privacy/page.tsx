import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#737373] hover:text-[#171717]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Home</span>
      </Link>

      <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-8 md:p-12 shadow-card space-y-6 text-[#171717]">
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-xs text-[#737373]">Last Updated: November 2026</p>

        <section className="space-y-3 text-sm leading-relaxed text-[#737373]">
          <h2 className="text-base font-semibold text-[#171717]">1. Information We Collect</h2>
          <p>
            VideoFlow is built on minimal data collection principles:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><strong>Account Data:</strong> If you register, we store your email address and an encrypted hash of your password.</li>
            <li><strong>Job URLs:</strong> URLs submitted for inspection or processing are logged temporarily to fulfill your processing request.</li>
            <li><strong>Telemetry:</strong> Basic anonymous metrics (job status, transcode durations, platform identifiers) to monitor system health and queue limits.</li>
          </ul>

          <h2 className="text-base font-semibold text-[#171717] pt-4">2. Retention and Temporary Storage</h2>
          <p>
            Media files submitted or generated during transcoding are retained only in temporary cache directories and are purged automatically via scheduled cron jobs within 60 minutes.
          </p>

          <h2 className="text-base font-semibold text-[#171717] pt-4">3. Third-Party Interactions</h2>
          <p>
            When you inspect a public URL, our server requests public metadata (e.g. oEmbed endpoints) on your behalf. We do not transmit your personal credentials or identity to third-party platforms.
          </p>

          <h2 className="text-base font-semibold text-[#171717] pt-4">4. Security Safeguards</h2>
          <p>
            We implement industry-standard security safeguards including strict SSRF blocking, IP verification, encrypted session cookies (HTTP-Only, SameSite), and isolated child-process media execution.
          </p>
        </section>
      </div>
    </div>
  );
}
