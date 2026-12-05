import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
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
        <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
        <p className="text-xs text-[#737373]">Last Updated: November 2026</p>

        <section className="space-y-3 text-sm leading-relaxed text-[#737373]">
          <h2 className="text-base font-semibold text-[#171717]">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the VideoFlow platform, you agree to be bound by these Terms of Service. If you do not agree to these terms, you must not access or use the platform.
          </p>

          <h2 className="text-base font-semibold text-[#171717] pt-4">2. Permitted and Authorised Use</h2>
          <p>
            VideoFlow is a software utility designed for processing, converting, inspecting, and managing media files that you own, have created, or have been granted explicit legal authorization to download and process.
          </p>
          <p>
            You explicitly agree that you will NOT:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>Download or duplicate copyrighted video or audio without express permission from the copyright holder.</li>
            <li>Use the service to circumvent digital rights management (DRM), access control mechanisms, or technological protection measures.</li>
            <li>Submit malicious URLs, private IP addresses, or attempt Server-Side Request Forgery (SSRF) against internal networks.</li>
            <li>Automate bulk scraping or overload platform infrastructure beyond designated rate limits.</li>
          </ul>

          <h2 className="text-base font-semibold text-[#171717] pt-4">3. Platform Independence & Compliance</h2>
          <p>
            VideoFlow is an independent technical platform. Third-party brand names, trademarks, and logos (such as YouTube, Meta, TikTok, X, Reddit, and Vimeo) are the property of their respective owners. Mention of these platforms is for compatibility and integration identification only.
          </p>

          <h2 className="text-base font-semibold text-[#171717] pt-4">4. File Storage & Automatic Deletion</h2>
          <p>
            VideoFlow provides temporary media processing buffers. Files uploaded or generated are temporary and scheduled for permanent automatic deletion within 60 minutes. We do not provide perpetual file hosting.
          </p>

          <h2 className="text-base font-semibold text-[#171717] pt-4">5. Disclaimer of Warranties & Limitation of Liability</h2>
          <p>
            The service is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis without warranties of any kind. VideoFlow shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the service.
          </p>
        </section>
      </div>
    </div>
  );
}
