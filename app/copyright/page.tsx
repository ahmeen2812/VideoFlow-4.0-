import React from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

export default function CopyrightPage() {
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
        <h1 className="text-3xl font-bold tracking-tight">Copyright & DMCA Policy</h1>
        <p className="text-xs text-[#737373]">Notice and Takedown Procedure</p>

        <section className="space-y-4 text-sm leading-relaxed text-[#737373]">
          <p>
            VideoFlow respects the intellectual property rights of creators and copyright holders and complies with the Digital Millennium Copyright Act (17 U.S.C. § 512).
          </p>

          <h2 className="text-base font-semibold text-[#171717]">1. Technical Service Provider Nature</h2>
          <p>
            VideoFlow is a software tool and intermediary utility. We do not host, store permanently, index, or broadcast copyrighted media files. All processing buffers are ephemeral and deleted automatically.
          </p>

          <h2 className="text-base font-semibold text-[#171717]">2. DMCA Takedown Notification</h2>
          <p>
            If you are a copyright owner or an agent authorized to act on behalf of one, and you believe that content processed or accessible through our utility infringes upon your copyright, please provide our Designated Copyright Agent with a written notice containing:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li>Physical or electronic signature of the authorized copyright owner.</li>
            <li>Identification of the copyrighted work claimed to have been infringed.</li>
            <li>Identification of the URL or material claimed to be infringing.</li>
            <li>Your contact information including address, telephone number, and email address.</li>
            <li>A statement that you have a good faith belief that use of the material is not authorized by the copyright owner.</li>
            <li>A statement, under penalty of perjury, that the information in the notification is accurate.</li>
          </ul>

          <div className="p-4 bg-[#F7F7F5] border border-[#E5E5E5] rounded-lg mt-4">
            <h3 className="font-semibold text-xs uppercase tracking-wider text-[#171717] mb-2 flex items-center gap-1.5">
              <Mail className="w-4 h-4" />
              <span>Designated Copyright Agent Contact:</span>
            </h3>
            <p className="text-xs text-[#171717] font-mono">
              Email: legal@videoflow.io<br />
              Subject: DMCA Copyright Notice — VideoFlow Platform
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
