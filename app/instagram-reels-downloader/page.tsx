import type { Metadata } from "next";
import { LANDING_PAGES } from "@/lib/seo/landing-pages-data";
import { PlatformLandingPage } from "@/components/seo/PlatformLandingPage";
import { getBreadcrumbJsonLd, getFaqJsonLd, getWebApplicationJsonLd } from "@/lib/seo/structured-data";

const config = LANDING_PAGES["instagram-reels-downloader"];

export const metadata: Metadata = {
  title: config.meta.title,
  description: config.meta.description,
  keywords: config.meta.keywords,
  alternates: { canonical: config.meta.canonical },
  openGraph: {
    title: config.meta.title,
    description: config.meta.description,
    url: config.meta.canonical,
  },
  twitter: {
    card: "summary_large_image",
    title: config.meta.title,
    description: config.meta.description,
  },
};

export default function InstagramReelsDownloaderPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbJsonLd(config.props.breadcrumbs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getFaqJsonLd(config.props.faqs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getWebApplicationJsonLd()) }}
      />
      <PlatformLandingPage {...config.props} />
    </>
  );
}
