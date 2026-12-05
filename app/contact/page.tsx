import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";
import { Mail, Shield, Building2, HelpCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Contact VideoFlow & Brivya Solutions | Support & Inquiries",
  description:
    "Get in touch with VideoFlow and Brivya Solutions. Support, business development, copyright, and DMCA inquiries.",
  alternates: { canonical: `${siteConfig.app.url}/contact` },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen py-12 lg:py-20 bg-[#F7F7F5]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717]">
            <span>Get In Touch</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717]">
            Contact VideoFlow
          </h1>
          <p className="text-base sm:text-lg text-[#737373] leading-relaxed">
            Have questions about our service, API integrations, enterprise subscription plans, or copyright inquiries? Reach out directly.
          </p>
        </div>

        {/* Channels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-3">
            <div className="w-8 h-8 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#171717]">
              <HelpCircle className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#171717]">Customer Support</h3>
            <p className="text-xs text-[#737373] leading-relaxed">
              For assistance with downloads, queue issues, account settings, or subscription management.
            </p>
            <div className="pt-2">
              <a
                href={`mailto:${siteConfig.contact.supportEmail}`}
                className="text-xs font-semibold text-[#171717] hover:underline"
              >
                {siteConfig.contact.supportEmail}
              </a>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-3">
            <div className="w-8 h-8 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#171717]">
              <Building2 className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#171717]">Business & Partnerships</h3>
            <p className="text-xs text-[#737373] leading-relaxed">
              Inquire about Brivya Solutions partnerships, volume licensing, or custom media processing pipelines.
            </p>
            <div className="pt-2">
              <a
                href={`mailto:${siteConfig.contact.businessEmail}`}
                className="text-xs font-semibold text-[#171717] hover:underline"
              >
                {siteConfig.contact.businessEmail}
              </a>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-3">
            <div className="w-8 h-8 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#171717]">
              <Shield className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#171717]">Legal & DMCA Notices</h3>
            <p className="text-xs text-[#737373] leading-relaxed">
              Official copyright takedown requests, legal inquiries, or platform policy compliance notices.
            </p>
            <div className="pt-2">
              <a
                href={`mailto:${siteConfig.contact.legalEmail}`}
                className="text-xs font-semibold text-[#171717] hover:underline"
              >
                {siteConfig.contact.legalEmail}
              </a>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-3">
            <div className="w-8 h-8 rounded-lg bg-[#F7F7F5] flex items-center justify-center text-[#171717]">
              <Mail className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#171717]">General Communication</h3>
            <p className="text-xs text-[#737373] leading-relaxed">
              General feedback, feature requests, or queries regarding Brivya Solutions software products.
            </p>
            <div className="pt-2">
              <a
                href={`mailto:${siteConfig.contact.generalEmail}`}
                className="text-xs font-semibold text-[#171717] hover:underline"
              >
                {siteConfig.contact.generalEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Company Identity */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 text-xs text-[#737373] space-y-2">
          <p className="font-semibold text-[#171717]">{siteConfig.company.name}</p>
          <p>Official Website: <a href={siteConfig.company.url} target="_blank" rel="noopener noreferrer" className="underline">{siteConfig.company.url}</a></p>
          <p>Founder & CEO: {siteConfig.founder.name}</p>
        </div>
      </div>
    </div>
  );
}
