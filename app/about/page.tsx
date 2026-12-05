import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import {
  getOrganizationJsonLd,
  getFounderJsonLd,
  getCeoProfilePageJsonLd,
  getBreadcrumbJsonLd,
} from "@/lib/seo/structured-data";
import {
  Shield,
  Sparkles,
  Heart,
  ExternalLink,
  ArrowRight,
  Code2,
  GraduationCap,
  Briefcase,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About VideoFlow & Brivya Solutions | CEO Ahmed Touqeer Raan",
  description:
    "About VideoFlow and Brivya Solutions (brivyasols.live), founded by CEO Ahmed Touqeer Raan (BS-IT, Riphah International University, Lahore, Pakistan). Nearly 5 years of experience in AI, LLMs, RAG, AI agents, MERN stack, Next.js, and SaaS engineering.",
  keywords: [
    "About VideoFlow",
    "Brivya Solutions",
    "brivyasols.live",
    "Ahmed Touqeer Raan",
    "Ahmed Touqeer Raan CEO",
    "Riphah International University BS-IT",
    "AI Developer Pakistan",
    "ahmedtouqeerraan",
    "ahmeen2812",
  ],
  authors: [
    { name: siteConfig.founder.name, url: siteConfig.founder.profileUrl },
    { name: siteConfig.company.name, url: siteConfig.company.url },
  ],
  creator: siteConfig.founder.name,
  publisher: siteConfig.company.name,
  openGraph: {
    type: "profile",
    title: "About VideoFlow & Brivya Solutions | CEO Ahmed Touqeer Raan",
    description:
      "Built by Brivya Solutions (brivyasols.live) and founded by CEO Ahmed Touqeer Raan — BS-IT (Riphah International University), AI & Full-Stack Systems Engineer.",
    url: `${siteConfig.app.url}/about`,
    siteName: siteConfig.app.name,
    firstName: "Ahmed",
    lastName: "Touqeer Raan",
    username: "ahmedtouqeerraan",
    images: [
      {
        url: "/images/ahmed-touqeer-raan.jpg",
        width: 1000,
        height: 1333,
        alt: "Ahmed Touqeer Raan — Founder & CEO of Brivya Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About VideoFlow & Brivya Solutions | CEO Ahmed Touqeer Raan",
    description:
      "VideoFlow is a product of Brivya Solutions, founded by CEO Ahmed Touqeer Raan (BS-IT, Riphah International University).",
    creator: "@ahmedtouqeerr",
    images: ["/images/ahmed-touqeer-raan.jpg"],
  },
  alternates: { canonical: `${siteConfig.app.url}/about` },
};

export default function AboutPage() {
  const orgJsonLd = getOrganizationJsonLd();
  const founderJsonLd = getFounderJsonLd();
  const profileJsonLd = getCeoProfilePageJsonLd();
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "About VideoFlow & CEO", url: "/about" },
  ]);

  return (
    <div className="min-h-screen py-12 lg:py-20 bg-[#F7F7F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(founderJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717]">
            <span>About Us</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717]">
            Built by Brivya Solutions
          </h1>
          <p className="text-base sm:text-lg text-[#737373] leading-relaxed">
            VideoFlow is an enterprise-grade universal video downloader and media intelligence platform engineered to make multimedia inspection and download delivery clean, fast, and secure.
          </p>
        </div>

        {/* Company Section */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
            <div>
              <div className="text-xs font-semibold text-[#737373] uppercase tracking-wider mb-1">
                Product of {siteConfig.company.name}
              </div>
              <h2 className="text-xl font-bold text-[#171717]">{siteConfig.company.name}</h2>
              <span className="text-xs text-[#737373]">{siteConfig.company.tagline}</span>
            </div>
            <a
              href={siteConfig.company.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:underline"
            >
              <span>Visit brivyasols.live</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-medium text-[#171717]">
              VideoFlow is a product of Brivya Solutions.
            </p>
            <p className="text-xs sm:text-sm text-[#737373] leading-relaxed">
              Headquartered in Sargodha, Punjab, Pakistan, Brivya Solutions is a digital product studio and software engineering company specializing in custom web applications, SaaS platforms, AI &amp; business automation, autonomous AI agents, cloud solutions, Microsoft Office Add-ins, and Google Workspace Add-ons.
            </p>
          </div>
        </div>

        {/* Founder & CEO Complete Dossier Card */}
        <article
          className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-6"
          itemScope
          itemType="https://schema.org/Person"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-4">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-[#171717]" />
              <h2 className="text-xl font-bold text-[#171717]">Founder &amp; CEO Leadership</h2>
            </div>
            <Link
              href="/leadership/ahmed-touqeer-raan"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:underline"
            >
              <span>Open Full CEO Dossier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row items-start gap-6">
            {/* Founder Photograph */}
            <div className="shrink-0">
              <div className="w-32 h-40 sm:w-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-[#E5E5E5] bg-[#171717] relative shadow-sm">
                <img
                  src={siteConfig.founder.imageUrl || "/images/ahmed-touqeer-raan.jpg"}
                  alt={`${siteConfig.founder.name} — ${siteConfig.founder.role} at ${siteConfig.company.name}`}
                  itemProp="image"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="space-y-3 flex-1">
              <div>
                <h3 className="text-xl font-bold text-[#171717]" itemProp="name">
                  <Link href="/leadership/ahmed-touqeer-raan" className="hover:underline">
                    {siteConfig.founder.name}
                  </Link>
                </h3>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#737373] mt-0.5">
                  <span className="font-semibold text-[#171717]" itemProp="jobTitle">
                    {siteConfig.founder.title}
                  </span>
                  <span>•</span>
                  <span>{siteConfig.founder.experience}</span>
                  <span>•</span>
                  <span itemProp="homeLocation">{siteConfig.founder.location}</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#737373] leading-relaxed" itemProp="description">
                {siteConfig.founder.bio}
              </p>

              {/* Education & Experience Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div
                  className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E5E5E5] space-y-1"
                  itemProp="alumniOf"
                  itemScope
                  itemType="https://schema.org/CollegeOrUniversity"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#171717]">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Education</span>
                  </div>
                  <div className="text-xs font-semibold text-[#171717]">
                    {siteConfig.founder.education.degree}
                  </div>
                  <div className="text-[11px] text-[#737373]" itemProp="name">
                    {siteConfig.founder.education.institution}, {siteConfig.founder.education.location}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E5E5E5] space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#171717]">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Leadership &amp; Roles</span>
                  </div>
                  <div className="text-xs font-semibold text-[#171717]">
                    CEO — Brivya Solutions
                  </div>
                  <div className="text-[11px] text-[#737373]">
                    AI &amp; Full-Stack Engineer — Addin Expert · Creator of VideoFlow &amp; Nexus AI
                  </div>
                </div>
              </div>

              {/* Technical Focus */}
              <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E5E5E5] text-[11px] text-[#525252] leading-relaxed">
                <strong className="text-[#171717]">Core Expertise:</strong> LLMs, RAG Pipelines, Autonomous AI Agents, Next.js, React, MERN Stack, TypeScript, Python, FastAPI, Google Workspace Add-ons, Microsoft Office Add-ins, MongoDB, SQL, Supabase &amp; Cloud Deployment.
              </div>

              {/* Founder Social & Official Leadership Links */}
              <div className="pt-2 flex flex-wrap gap-2 text-xs">
                {siteConfig.founder.profileUrl && (
                  <a
                    href={siteConfig.founder.profileUrl}
                    target="_blank"
                    rel="me noopener noreferrer"
                    itemProp="sameAs"
                    className="px-3 py-1.5 rounded-lg border border-[#171717] bg-[#171717] font-medium text-[#FFFFFF] hover:bg-[#333333] transition-colors inline-flex items-center gap-1"
                  >
                    <span>Brivya Solutions CEO Page</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {siteConfig.founder.socials.linkedin && (
                  <a
                    href={siteConfig.founder.socials.linkedin}
                    target="_blank"
                    rel="me noopener noreferrer"
                    itemProp="sameAs"
                    className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-[#F7F7F5] font-medium text-[#171717] hover:bg-[#EAEAE8] transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
                {siteConfig.founder.socials.github && (
                  <a
                    href={siteConfig.founder.socials.github}
                    target="_blank"
                    rel="me noopener noreferrer"
                    itemProp="sameAs"
                    className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-[#F7F7F5] font-medium text-[#171717] hover:bg-[#EAEAE8] transition-colors"
                  >
                    GitHub (@ahmeen2812)
                  </a>
                )}
                {siteConfig.founder.socials.x && (
                  <a
                    href={siteConfig.founder.socials.x}
                    target="_blank"
                    rel="me noopener noreferrer"
                    itemProp="sameAs"
                    className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-[#F7F7F5] font-medium text-[#171717] hover:bg-[#EAEAE8] transition-colors"
                  >
                    X (@ahmedtouqeerr)
                  </a>
                )}
                {siteConfig.founder.socials.instagram && (
                  <a
                    href={siteConfig.founder.socials.instagram}
                    target="_blank"
                    rel="me noopener noreferrer"
                    itemProp="sameAs"
                    className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-[#F7F7F5] font-medium text-[#171717] hover:bg-[#EAEAE8] transition-colors"
                  >
                    Instagram
                  </a>
                )}
                {siteConfig.founder.socials.tiktok && (
                  <a
                    href={siteConfig.founder.socials.tiktok}
                    target="_blank"
                    rel="me noopener noreferrer"
                    itemProp="sameAs"
                    className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-[#F7F7F5] font-medium text-[#171717] hover:bg-[#EAEAE8] transition-colors"
                  >
                    TikTok
                  </a>
                )}
                {siteConfig.founder.socials.facebook && (
                  <a
                    href={siteConfig.founder.socials.facebook}
                    target="_blank"
                    rel="me noopener noreferrer"
                    itemProp="sameAs"
                    className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-[#F7F7F5] font-medium text-[#171717] hover:bg-[#EAEAE8] transition-colors"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>
          </div>
        </article>

        {/* Support Us / Donation Section */}
        {(siteConfig.donations.buymeacoffee || siteConfig.donations.kofi || siteConfig.donations.general) && (
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500" />
              <h2 className="text-xl font-bold text-[#171717]">Help Us Build More Useful Tools</h2>
            </div>
            <p className="text-xs sm:text-sm text-[#737373] leading-relaxed">
              VideoFlow is developed with the goal of making useful digital tools accessible to everyone. Your support helps us improve our products, maintain infrastructure, and build more free tools for creators worldwide.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              {siteConfig.donations.buymeacoffee && (
                <a
                  href={siteConfig.donations.buymeacoffee}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm">
                    Buy Me a Coffee
                  </Button>
                </a>
              )}
              {siteConfig.donations.kofi && (
                <a
                  href={siteConfig.donations.kofi}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm">
                    Support on Ko-fi
                  </Button>
                </a>
              )}
              {siteConfig.donations.general && (
                <a
                  href={siteConfig.donations.general}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm">
                    General Donation
                  </Button>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 space-y-2">
            <Shield className="w-5 h-5 text-[#171717]" />
            <h3 className="font-bold text-sm text-[#171717]">Zero Server Retention</h3>
            <p className="text-xs text-[#737373] leading-relaxed">
              We never permanently store media files on our disks. Streams are piped directly to your browser download manager.
            </p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 space-y-2">
            <Sparkles className="w-5 h-5 text-[#171717]" />
            <h3 className="font-bold text-sm text-[#171717]">Clean Monochromatic UX</h3>
            <p className="text-xs text-[#737373] leading-relaxed">
              No distracting popups, fake download buttons, or deceptive affiliate traps. A calm, professional software aesthetic.
            </p>
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 space-y-2">
            <MapPin className="w-5 h-5 text-[#171717]" />
            <h3 className="font-bold text-sm text-[#171717]">Platform Compliance</h3>
            <p className="text-xs text-[#737373] leading-relaxed">
              We respect platform terms, private account permissions, and DMCA copyright policies across all integrations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
