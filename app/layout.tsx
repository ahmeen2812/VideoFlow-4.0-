import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { siteConfig } from "@/lib/config/site";
import {
  getWebSiteJsonLd,
  getOrganizationJsonLd,
  getFounderJsonLd,
  getWebApplicationJsonLd,
  getFounderSameAsLinks,
} from "@/lib/seo/structured-data";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#F7F7F5",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.app.url),
  applicationName: siteConfig.app.name,
  title: {
    default: "VideoFlow — Universal Video Downloader & Creator Intelligence | Brivya Solutions",
    template: "%s | VideoFlow",
  },
  description:
    "Free universal video downloader by Brivya Solutions (brivyasols.live), founded by CEO Ahmed Touqeer Raan. Paste video links from YouTube, TikTok, Instagram, Facebook, X, Reddit, Vimeo, and download actual HD files to your device.",
  keywords: [
    "video downloader",
    "universal video downloader",
    "online video downloader",
    "free video downloader",
    "youtube video downloader",
    "youtube shorts downloader",
    "instagram reels downloader",
    "tiktok video downloader",
    "facebook video downloader",
    "x video downloader",
    "reddit video downloader",
    "brivya solutions",
    "brivyasols.live",
    "ahmed touqeer raan",
    "ahmed touqeer raan ceo",
    "riphah international university",
  ],
  authors: [
    { name: siteConfig.founder.name, url: siteConfig.founder.profileUrl },
    { name: siteConfig.company.name, url: siteConfig.company.url },
  ],
  creator: siteConfig.founder.name,
  publisher: siteConfig.company.name,
  category: "Multimedia Software & SaaS",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "VideoFlow — Universal Video Downloader & Creator Intelligence",
    description:
      "Enterprise universal video manager and media extraction engine by Brivya Solutions, founded by CEO Ahmed Touqeer Raan. Inspect, transcode, and download authorised media directly to your computer.",
    type: "website",
    locale: "en_US",
    siteName: siteConfig.app.name,
    url: siteConfig.app.url,
    images: [
      {
        url: "/icons/icon-512x512.png",
        width: 512,
        height: 512,
        alt: "VideoFlow by Brivya Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VideoFlow — Universal Video Downloader by Brivya Solutions",
    description:
      "Created by CEO Ahmed Touqeer Raan at Brivya Solutions. Inspect and download authorised video content directly to your device.",
    creator: "@ahmedtouqeerr",
    site: "@brivyasolutions",
  },
  verification: {
    google: siteConfig.seo.googleSiteVerification,
    other: {
      ...(siteConfig.seo.bingSiteVerification
        ? { "msvalidate.01": siteConfig.seo.bingSiteVerification }
        : {}),
    },
  },
  other: {
    "ceo": siteConfig.founder.name,
    "founder": siteConfig.founder.name,
    "founder-role": siteConfig.founder.role,
    "founder-education": `${siteConfig.founder.education.degree}, ${siteConfig.founder.education.institution}`,
    "organization": siteConfig.company.name,
    "organization-url": siteConfig.company.url,
    "ceo-profile": siteConfig.founder.profileUrl || `${siteConfig.app.url}/leadership/ahmed-touqeer-raan`,
    "DC.creator": siteConfig.founder.name,
    "DC.publisher": siteConfig.company.name,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  alternates: {
    canonical: siteConfig.app.url,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const websiteJsonLd = getWebSiteJsonLd();
  const organizationJsonLd = getOrganizationJsonLd();
  const founderJsonLd = getFounderJsonLd();
  const webAppJsonLd = getWebApplicationJsonLd();
  const sameAsLinks = getFounderSameAsLinks();

  return (
    <html lang="en">
      <head>
        <link rel="author" href={siteConfig.founder.profileUrl || "/leadership/ahmed-touqeer-raan"} />
        <link rel="alternate" type="text/plain" title="LLM Discovery Profile" href="/llms.txt" />
        {sameAsLinks.map((href) => (
          <link key={href} rel="me" href={href} />
        ))}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(founderJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased bg-[#F7F7F5] text-[#171717]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
