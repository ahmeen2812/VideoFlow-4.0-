/**
 * VideoFlow 4.0 — Centralized Site & Environment Configuration
 * Supplies brand identity, founder/CEO profile, education, experience,
 * contact links, external integrations, and security tokens.
 */

export interface SiteConfig {
  app: {
    name: string;
    shortName: string;
    url: string;
    description: string;
    tagline: string;
    logoUrl?: string;
  };
  company: {
    name: string;
    url: string;
    tagline: string;
    headquarters: string;
    email: string;
    phone: string;
    logoUrl?: string;
  };
  founder: {
    name: string;
    role: string;
    title: string;
    experience: string;
    location: string;
    company: string;
    bio: string;
    disambiguatingDescription: string;
    quote: string;
    education: {
      degree: string;
      institution: string;
      location: string;
    };
    profileUrl?: string;
    imageUrl?: string;
    socials: {
      fiverr?: string;
      github?: string;
      linkedin?: string;
      x?: string;
      facebook?: string;
      instagram?: string;
      tiktok?: string;
      youtube?: string;
      website?: string;
    };
  };
  contact: {
    generalEmail: string;
    supportEmail: string;
    businessEmail: string;
    legalEmail: string;
  };
  socials: {
    github?: string;
    linkedin?: string;
    instagram?: string;
    facebook?: string;
    x?: string;
    youtube?: string;
    tiktok?: string;
    threads?: string;
  };
  donations: {
    buymeacoffee?: string;
    kofi?: string;
    general?: string;
  };
  seo: {
    googleSiteVerification?: string;
    bingSiteVerification?: string;
    ga4MeasurementId?: string;
  };
  auth: {
    googleClientId?: string;
  };
}

const resolvedAppUrl =
  process.env.APP_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://videoflow.io");

export const siteConfig: SiteConfig = {
  app: {
    name: process.env.APP_NAME || "VideoFlow",
    shortName: "VF",
    url: resolvedAppUrl,
    description:
      "Enterprise universal video downloader and media intelligence platform by Brivya Solutions. Extract, inspect, and download authorised media directly to your computer.",
    tagline: "Universal Video Downloader & Creator Intelligence",
    logoUrl: process.env.APP_LOGO_URL || undefined,
  },
  company: {
    name: process.env.COMPANY_NAME || "Brivya Solutions",
    url: process.env.COMPANY_URL || "https://www.brivyasols.live/",
    tagline: "We build digital products. We acquire customers. We automate growth.",
    headquarters: "Sargodha, Punjab, Pakistan",
    email: "brivyasolutions@gmail.com",
    phone: "+92 323 5033721",
    logoUrl: process.env.COMPANY_LOGO_URL || undefined,
  },
  founder: {
    name: process.env.FOUNDER_NAME || "Ahmed Touqeer Raan",
    role: process.env.FOUNDER_ROLE || "Founder & Chief Executive Officer (CEO)",
    title:
      process.env.FOUNDER_TITLE ||
      "Founder & CEO at Brivya Solutions | Software Engineer | AI & Full-Stack Systems",
    experience:
      process.env.FOUNDER_EXPERIENCE ||
      "Nearly 5 years of hands-on experience in software engineering & digital products",
    location: process.env.FOUNDER_LOCATION || "Punjab, Pakistan (Sargodha & Lahore)",
    company: "Brivya Solutions",
    bio:
      process.env.FOUNDER_BIO ||
      "Ahmed Touqeer Raan is a software engineer, technology entrepreneur, and the Founder & Chief Executive Officer (CEO) of Brivya Solutions (brivyasols.live), bringing nearly five years of hands-on experience in full-stack software development, SaaS architecture, autonomous AI agents, LLM & RAG systems, and digital product engineering. Holding a Bachelor of Science in Information Technology (BS-IT) from Riphah International University, Lahore, Pakistan, he directs Brivya Solutions alongside Co-Founder & COO Aqsa Imran and is the creator and lead architect of VideoFlow.",
    disambiguatingDescription:
      "Founder & Chief Executive Officer (CEO) of Brivya Solutions (www.brivyasols.live) — software architect specializing in full-stack & frontend engineering, MERN stack, Next.js, TypeScript, LLM & RAG applications, AI agents, AI automation, Google Workspace add-ons, and Microsoft Office add-ins.",
    quote:
      "Great software doesn't just solve problems. It creates new possibilities through intelligent engineering.",
    education: {
      degree: "Bachelor of Science in Information Technology (BS-IT)",
      institution: "Riphah International University",
      location: "Lahore, Pakistan",
    },
    profileUrl:
      process.env.FOUNDER_PROFILE_URL ||
      "https://www.brivyasols.live/leadership/ahmed-touqeer-raan",
    imageUrl: process.env.FOUNDER_IMAGE_PATH || "/images/ahmed-touqeer-raan.jpg",
    socials: {
      fiverr: process.env.FOUNDER_FIVERR_URL || undefined,
      github: process.env.FOUNDER_GITHUB_URL || "https://github.com/ahmeen2812",
      linkedin:
        process.env.FOUNDER_LINKEDIN_URL ||
        "https://www.linkedin.com/in/ahmed-touqeer-raan-4105503a7/",
      x: process.env.FOUNDER_X_URL || "https://x.com/ahmedtouqeerr",
      facebook:
        process.env.FOUNDER_FACEBOOK_URL ||
        "https://www.facebook.com/ahmedtouqeerraan",
      instagram:
        process.env.FOUNDER_INSTAGRAM_URL ||
        "https://www.instagram.com/ahmedtouqeerraan?lqvp=dGp6NGY1M2lwYTNm",
      tiktok:
        process.env.FOUNDER_TIKTOK_URL ||
        "https://www.tiktok.com/@ahmedtouqeerraan",
      youtube: process.env.FOUNDER_YOUTUBE_URL || undefined,
      website:
        process.env.FOUNDER_WEBSITE_URL ||
        "https://www.brivyasols.live/leadership/ahmed-touqeer-raan",
    },
  },
  contact: {
    generalEmail: process.env.CONTACT_EMAIL || "brivyasolutions@gmail.com",
    supportEmail: process.env.SUPPORT_EMAIL || "support@videoflow.io",
    businessEmail: process.env.BUSINESS_EMAIL || "brivyasolutions@gmail.com",
    legalEmail: process.env.LEGAL_EMAIL || "legal@videoflow.io",
  },
  socials: {
    github: process.env.GITHUB_URL || "https://github.com/Brivya-Solutions",
    linkedin: process.env.LINKEDIN_URL || "https://www.linkedin.com/company/brivya-solutoins/",
    instagram: process.env.INSTAGRAM_URL || "https://www.instagram.com/brivyasolutions/",
    facebook: process.env.FACEBOOK_URL || undefined,
    x: process.env.X_URL || "https://x.com/brivyasolutions",
    youtube: process.env.YOUTUBE_URL || undefined,
    tiktok: process.env.TIKTOK_URL || undefined,
    threads: process.env.THREADS_URL || undefined,
  },
  donations: {
    buymeacoffee: process.env.BUYMEACOFFEE_URL || undefined,
    kofi: process.env.KOFI_URL || undefined,
    general: process.env.DONATION_URL || undefined,
  },
  seo: {
    googleSiteVerification:
      process.env.GOOGLE_SITE_VERIFICATION ||
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      "M21i-px4jWdu9XMLNi-NrXQ6awroIn3bxjEqk4g63FM",
    bingSiteVerification: process.env.BING_SITE_VERIFICATION || undefined,
    ga4MeasurementId: process.env.GA4_MEASUREMENT_ID || undefined,
  },
  auth: {
    googleClientId: process.env.GOOGLE_CLIENT_ID || undefined,
  },
};
