import { describe, it, expect } from "vitest";
import {
  getWebSiteJsonLd,
  getOrganizationJsonLd,
  getFounderJsonLd,
  getCeoProfilePageJsonLd,
  getBreadcrumbJsonLd,
  getFaqJsonLd,
} from "@/lib/seo/structured-data";

describe("SEO & JSON-LD Structured Data", () => {
  it("should generate valid WebSite schema for VideoFlow", () => {
    const jsonLd = getWebSiteJsonLd();
    expect(jsonLd["@type"]).toBe("WebSite");
    expect(jsonLd.name).toBe("VideoFlow");
    expect(jsonLd.alternateName).toBe("VF");
    expect(jsonLd.url).toBeDefined();
    expect(jsonLd.potentialAction).toBeDefined();
  });

  it("should generate valid Organization schema for Brivya Solutions", () => {
    const jsonLd = getOrganizationJsonLd();
    expect(jsonLd["@type"]).toBe("Organization");
    expect(jsonLd["@id"]).toBe("https://www.brivyasols.live/#organization");
    expect(jsonLd.name).toBe("Brivya Solutions");
    expect(jsonLd.url).toContain("brivyasols.live");
    expect(jsonLd.founder).toBeDefined();
  });

  it("should generate valid Person schema for CEO Ahmed Touqeer Raan with education and all social links", () => {
    const jsonLd = getFounderJsonLd();
    expect(jsonLd["@type"]).toBe("Person");
    expect(jsonLd["@id"]).toBe("https://www.brivyasols.live/#ahmed-toqeer-r");
    expect(jsonLd.name).toBe("Ahmed Touqeer Raan");
    expect(jsonLd.alumniOf?.name).toBe("Riphah International University");
    expect(jsonLd.hasCredential?.name).toContain("BS-IT");
    expect(jsonLd.sameAs).toContain("https://www.brivyasols.live/leadership/ahmed-touqeer-raan");
    expect(jsonLd.sameAs).toContain("https://www.linkedin.com/in/ahmed-touqeer-raan-4105503a7/");
    expect(jsonLd.sameAs).toContain("https://github.com/ahmeen2812");
    expect(jsonLd.sameAs).toContain("https://x.com/ahmedtouqeerr");
    expect(jsonLd.sameAs).toContain("https://www.tiktok.com/@ahmedtouqeerraan");
    expect(jsonLd.sameAs).toContain("https://www.facebook.com/ahmedtouqeerraan");
  });

  it("should generate valid ProfilePage schema for CEO page", () => {
    const profileJsonLd = getCeoProfilePageJsonLd();
    expect(profileJsonLd["@type"]).toBe("ProfilePage");
    expect(profileJsonLd.url).toContain("/leadership/ahmed-touqeer-raan");
    expect(profileJsonLd.mainEntity.name).toBe("Ahmed Touqeer Raan");
  });

  it("should generate valid BreadcrumbList and FAQPage schemas", () => {
    const breadcrumbs = getBreadcrumbJsonLd([
      { name: "Home", url: "/" },
      { name: "YouTube Downloader", url: "/youtube-downloader" },
    ]);
    expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
    expect(breadcrumbs.itemListElement.length).toBe(2);

    const faq = getFaqJsonLd([
      { question: "Is this free?", answer: "Yes, free for individual downloads." },
    ]);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity[0].name).toBe("Is this free?");
  });
});
