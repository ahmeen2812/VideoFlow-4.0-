import { siteConfig } from "../config/site";

const ORG_ID = "https://www.brivyasols.live/#organization";
const PERSON_ID = "https://www.brivyasols.live/#ahmed-toqeer-r";

export function getFounderSameAsLinks(): string[] {
  return [
    siteConfig.founder.profileUrl,
    siteConfig.founder.socials.linkedin,
    siteConfig.founder.socials.github,
    siteConfig.founder.socials.x,
    siteConfig.founder.socials.instagram,
    siteConfig.founder.socials.tiktok,
    siteConfig.founder.socials.facebook,
    siteConfig.founder.socials.youtube,
    siteConfig.founder.socials.fiverr,
    siteConfig.company.url,
  ].filter((v, idx, arr): v is string => Boolean(v) && arr.indexOf(v) === idx);
}

export function getWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.app.url}/#website`,
    name: siteConfig.app.name,
    alternateName: siteConfig.app.shortName,
    url: siteConfig.app.url,
    description: siteConfig.app.description,
    publisher: {
      "@id": ORG_ID,
    },
    creator: {
      "@id": PERSON_ID,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.app.url}/?url={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function getOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.company.name,
    alternateName: ["Brivya Tech Studio", "brivyasols.live", "Brivya"],
    url: siteConfig.company.url,
    mainEntityOfPage: siteConfig.company.url,
    slogan: siteConfig.company.tagline,
    logo: siteConfig.company.logoUrl || `${siteConfig.app.url}/icons/icon-512x512.png`,
    description:
      "Brivya Solutions (brivyasols.live) is a digital product studio and software engineering company led by Founder & CEO Ahmed Touqeer Raan — specializing in Web Development, SaaS Engineering, AI & Business Automation, Autonomous AI Agents, Cloud Solutions, Microsoft Office Add-ins, and Google Workspace Add-ons.",
    email: siteConfig.company.email,
    telephone: siteConfig.company.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Sargodha",
      addressRegion: "Punjab",
      addressCountry: "PK",
    },
    areaServed: "Worldwide",
    founder: {
      "@id": PERSON_ID,
    },
    knowsAbout: [
      "Web Development & Custom Software",
      "SaaS Product Engineering",
      "AI & Business Process Automation",
      "Autonomous AI Agents",
      "Large Language Models (LLMs) & RAG Systems",
      "Cloud & Technology Solutions",
      "Microsoft Office Add-in Development",
      "Google Workspace Add-ons Development",
    ],
    sameAs: [
      siteConfig.company.url,
      siteConfig.founder.profileUrl,
      siteConfig.socials.linkedin,
      siteConfig.socials.github,
      siteConfig.socials.x,
      siteConfig.socials.instagram,
    ].filter((v, idx, arr): v is string => Boolean(v) && arr.indexOf(v) === idx),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: siteConfig.company.email,
      telephone: siteConfig.company.phone,
      availableLanguage: ["English"],
    },
  };
}

export function getFounderJsonLd() {
  const imageAbsoluteUrl = siteConfig.founder.imageUrl?.startsWith("http")
    ? siteConfig.founder.imageUrl
    : `${siteConfig.app.url}${siteConfig.founder.imageUrl || "/images/ahmed-touqeer-raan.jpg"}`;

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    identifier: "ahmed-touqeer-raan",
    name: siteConfig.founder.name,
    alternateName: [
      "ahmedtouqeerr",
      "ahmedtouqeerraan",
      "ahmeen2812",
      "Ahmed Touqeer",
      "Touqeer Raan",
      "Ahmed Raan",
    ],
    givenName: "Ahmed",
    additionalName: "Touqeer",
    familyName: "Raan",
    jobTitle: siteConfig.founder.role,
    disambiguatingDescription: siteConfig.founder.disambiguatingDescription,
    description: siteConfig.founder.bio,
    image: {
      "@type": "ImageObject",
      url: imageAbsoluteUrl,
      contentUrl: imageAbsoluteUrl,
      width: 1000,
      height: 1333,
      caption: `${siteConfig.founder.name} — Founder & CEO of ${siteConfig.company.name}`,
    },
    url: siteConfig.founder.profileUrl || `${siteConfig.app.url}/leadership/ahmed-touqeer-raan`,
    mainEntityOfPage: [
      `${siteConfig.app.url}/leadership/ahmed-touqeer-raan`,
      siteConfig.founder.profileUrl || "https://www.brivyasols.live/leadership/ahmed-touqeer-raan",
    ],
    email: siteConfig.company.email,
    nationality: {
      "@type": "Country",
      name: "Pakistan",
    },
    homeLocation: {
      "@type": "Place",
      name: "Punjab, Pakistan",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Sargodha",
        addressRegion: "Punjab",
        addressCountry: "PK",
      },
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: siteConfig.founder.education.institution,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lahore",
        addressRegion: "Punjab",
        addressCountry: "PK",
      },
    },
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "degree",
      name: siteConfig.founder.education.degree,
      recognizedBy: {
        "@type": "CollegeOrUniversity",
        name: siteConfig.founder.education.institution,
      },
    },
    hasOccupation: {
      "@type": "Occupation",
      name: "Chief Executive Officer & Full-Stack AI Software Architect",
      occupationalCategory: "11-1011.00",
      skills:
        "Full-Stack Development, Frontend Development, MERN Stack, Next.js, TypeScript, Python, FastAPI, Large Language Models (LLMs), RAG Systems, AI Agents, AI Automation, Google Workspace Add-ons, Microsoft Office Add-ins, SaaS Engineering",
    },
    worksFor: [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: siteConfig.company.name,
        url: siteConfig.company.url,
      },
      {
        "@type": "Organization",
        name: "Addin Expert",
        description: "AI & Full-Stack Engineer specializing in Microsoft Office Add-ins and Google Workspace solutions",
      },
    ],
    affiliation: {
      "@id": ORG_ID,
    },
    brand: {
      "@id": ORG_ID,
    },
    knowsAbout: [
      "Artificial Intelligence",
      "Large Language Models (LLMs)",
      "Retrieval-Augmented Generation (RAG)",
      "Autonomous AI Agents",
      "AI Business Process Automation",
      "Full-Stack Development",
      "Frontend Engineering",
      "MERN Stack Development",
      "Next.js",
      "React.js",
      "TypeScript",
      "Python",
      "FastAPI",
      "Node.js",
      "NestJS",
      "Google Workspace Add-ons & Apps Script",
      "Microsoft Office Add-ins (Word & Excel)",
      "SaaS Architecture",
      "Multimedia Streaming & FFmpeg Processing",
      "VideoFlow",
    ],
    sameAs: getFounderSameAsLinks(),
  };
}

export function getCeoProfilePageJsonLd() {
  const pageUrl = `${siteConfig.app.url}/leadership/ahmed-touqeer-raan`;
  const officialLeadershipUrl =
    siteConfig.founder.profileUrl || "https://www.brivyasols.live/leadership/ahmed-touqeer-raan";
  const imageAbsoluteUrl = `${siteConfig.app.url}/images/ahmed-touqeer-raan.jpg`;

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${pageUrl}#profilepage`,
    url: pageUrl,
    dateCreated: "2026-12-03T00:00:00+05:00",
    dateModified: new Date().toISOString(),
    name: `${siteConfig.founder.name} — Founder & CEO of ${siteConfig.company.name}`,
    description: siteConfig.founder.bio,
    primaryImageOfPage: imageAbsoluteUrl,
    isPartOf: {
      "@id": `${siteConfig.app.url}/#website`,
    },
    about: {
      "@id": PERSON_ID,
    },
    mainEntity: getFounderJsonLd(),
    relatedLink: [
      officialLeadershipUrl,
      siteConfig.company.url,
      "https://github.com/ahmeen2812/ahmeen2812",
      `${siteConfig.app.url}/about`,
    ],
    inLanguage: "en-US",
  };
}

export function getWebApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteConfig.app.name,
    url: siteConfig.app.url,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web, Windows, macOS, Linux, iOS, Android",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    creator: {
      "@id": ORG_ID,
    },
    author: {
      "@id": PERSON_ID,
    },
  };
}

export function getBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${siteConfig.app.url}${item.url}`,
    })),
  };
}

export function getFaqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
