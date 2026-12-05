import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import {
  getCeoProfilePageJsonLd,
  getFounderJsonLd,
  getOrganizationJsonLd,
  getBreadcrumbJsonLd,
} from "@/lib/seo/structured-data";
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Puzzle,
  Quote,
  Server,
  Sparkles,
  ArrowRight,
  FolderGit2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const pageUrl = `${siteConfig.app.url}/leadership/ahmed-touqeer-raan`;
const officialCompanyCeoUrl =
  siteConfig.founder.profileUrl || "https://www.brivyasols.live/leadership/ahmed-touqeer-raan";

export const metadata: Metadata = {
  title: "Ahmed Touqeer Raan — Founder & CEO of Brivya Solutions | Creator of VideoFlow",
  description:
    "Official leadership biography of Ahmed Touqeer Raan, Founder & Chief Executive Officer (CEO) of Brivya Solutions (brivyasols.live) and Creator of VideoFlow. BS-IT graduate from Riphah International University, Lahore, Pakistan with nearly 5 years of experience in AI, LLMs, RAG, AI agents, MERN stack, Next.js, and SaaS engineering.",
  keywords: [
    "Ahmed Touqeer Raan",
    "Ahmed Touqeer",
    "Touqeer Raan",
    "Ahmed Raan",
    "Brivya Solutions CEO",
    "brivyasols.live",
    "VideoFlow founder",
    "Riphah International University BS-IT",
    "AI Developer Pakistan",
    "MERN Stack Developer Pakistan",
    "ahmedtouqeerraan",
    "ahmedtouqeerr",
    "ahmeen2812",
  ],
  authors: [
    { name: "Ahmed Touqeer Raan", url: officialCompanyCeoUrl },
    { name: "Brivya Solutions", url: siteConfig.company.url },
  ],
  creator: "Ahmed Touqeer Raan",
  publisher: "Brivya Solutions",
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
    type: "profile",
    title: "Ahmed Touqeer Raan — Founder & CEO of Brivya Solutions",
    description:
      "Founder & CEO of Brivya Solutions (brivyasols.live), BS-IT (Riphah International University, Lahore), AI & Full-Stack Systems Engineer with nearly 5 years of experience.",
    url: pageUrl,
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
    title: "Ahmed Touqeer Raan — Founder & CEO | Brivya Solutions",
    description:
      "Software Engineer, AI Systems Architect, Founder & CEO of Brivya Solutions (brivyasols.live) and Creator of VideoFlow.",
    creator: "@ahmedtouqeerr",
    images: ["/images/ahmed-touqeer-raan.jpg"],
  },
  alternates: {
    canonical: pageUrl,
  },
};

export default function CeoLeadershipPage() {
  const profilePageJsonLd = getCeoProfilePageJsonLd();
  const founderJsonLd = getFounderJsonLd();
  const organizationJsonLd = getOrganizationJsonLd();
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "About", url: "/about" },
    { name: "Ahmed Touqeer Raan (CEO)", url: "/leadership/ahmed-touqeer-raan" },
  ]);

  const officialProfiles = [
    {
      label: "Brivya Solutions Official Bio",
      handle: "brivyasols.live/leadership/ahmed-touqeer-raan",
      href: officialCompanyCeoUrl,
      primary: true,
    },
    {
      label: "Brivya Solutions Website",
      handle: "www.brivyasols.live",
      href: siteConfig.company.url,
      primary: true,
    },
    {
      label: "LinkedIn",
      handle: "in/ahmed-touqeer-raan-4105503a7",
      href: siteConfig.founder.socials.linkedin,
    },
    {
      label: "GitHub Profile & README",
      handle: "github.com/ahmeen2812",
      href: siteConfig.founder.socials.github,
    },
    {
      label: "X (Twitter)",
      handle: "@ahmedtouqeerr",
      href: siteConfig.founder.socials.x,
    },
    {
      label: "Instagram",
      handle: "@ahmedtouqeerraan",
      href: siteConfig.founder.socials.instagram,
    },
    {
      label: "TikTok",
      handle: "@ahmedtouqeerraan",
      href: siteConfig.founder.socials.tiktok,
    },
    {
      label: "Facebook",
      handle: "ahmedtouqeerraan",
      href: siteConfig.founder.socials.facebook,
    },
  ].filter((item): item is { label: string; handle: string; href: string; primary?: boolean } =>
    Boolean(item.href)
  );

  const selectedProjects = [
    {
      name: "VideoFlow — Universal Video Downloader & Media Platform",
      tag: "Flagship SaaS Product · Brivya Solutions",
      description:
        "Enterprise universal video downloader and media intelligence SaaS featuring zero-disk in-memory FFmpeg muxing, chunked Range delivery, Paddle Billing subscriptions, personalized discovery, and multi-platform support.",
      repoUrl: "/",
      repoLabel: "Launch VideoFlow",
      isInternal: true,
    },
    {
      name: "Nexus — AI-Powered Desktop Assistant",
      tag: "Open Source · Python / AI",
      description:
        "Personal desktop assistant engineered for voice-command interaction, AI-powered responses, desktop task automation, and an offline-first personal productivity workflow.",
      repoUrl: "https://github.com/ahmeen2812/Nexus",
      repoLabel: "View GitHub Repository",
    },
    {
      name: "UAE Employment Visa Portal",
      tag: "Web Application · Full-Stack",
      description:
        "Online employment visa information and application portal designed for streamlined residency guidance and structured candidate workflows.",
      repoUrl: "https://github.com/ahmeen2812/dall-uae-residency-portal",
      liveUrl: "https://dubai-uae-employment-visa.vercel.app/",
      repoLabel: "View Repository",
    },
    {
      name: "Riphah International College & University Website",
      tag: "Frontend Engineering · React 19 + Vite",
      description:
        "Responsive academic institution web platform engineered with React 19, Vite, React Router DOM, CSS Modules, and modern component architecture.",
      repoUrl: "https://github.com/ahmeen2812/riphah-web-site",
      liveUrl: "https://riphah-web-site.vercel.app/",
      repoLabel: "View Repository",
    },
  ];

  const techDomains = [
    {
      icon: Cpu,
      title: "AI Engineering, LLMs & RAG",
      items: [
        "Large Language Models (LLM APIs, Prompt Engineering, Function Calling, Structured Outputs)",
        "Retrieval-Augmented Generation (Document Ingestion, Chunking, Embeddings, Vector & Semantic Search)",
        "Autonomous AI Agents (Tool Calling, Multi-Step Planning, Context-Aware Workflows)",
        "AI Business Process Automation & Google Trends / Image Enhancement Systems",
      ],
    },
    {
      icon: Layers,
      title: "Full-Stack & SaaS Engineering",
      items: [
        "Frontend: React.js, Next.js, TypeScript, JavaScript, Angular, AngularJS, Tailwind CSS, Material UI, Bootstrap",
        "Backend: Node.js, Express.js, NestJS, Python, FastAPI, Flask, PHP, REST APIs, JWT Authentication",
        "Architecture: Full-Stack SaaS, Modular API-First Design, Role-Based Auth, Payment & Webhook Integrations",
      ],
    },
    {
      icon: Puzzle,
      title: "Google & Microsoft Productivity Add-ons",
      items: [
        "Google Workspace APIs, Google Apps Script & Google Workspace Add-ons (Sheets, Docs, Gmail, Forms)",
        "Microsoft Office Web Add-ins (Word Add-ins, Excel Add-ins, Outlook & PowerPoint)",
        "Custom Document Workflow Automation & Enterprise Productivity Extensions",
      ],
    },
    {
      icon: Database,
      title: "Databases, Languages & Infrastructure",
      items: [
        "Databases & Data: MongoDB, SQL, PostgreSQL, SQLite, Firebase, Supabase, Apache Spark",
        "Primary Languages: Python, JavaScript, TypeScript, PHP, SQL · Additional: C, C++, C#, Ruby, Assembly",
        "Tools & Deployment: Git/GitHub, Electron.js, Vite, Vercel, Nginx, Apache, Postman, FFmpeg",
      ],
    },
  ];

  return (
    <div className="min-h-screen py-12 lg:py-20 bg-[#F7F7F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(founderJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <article
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10"
        itemScope
        itemType="https://schema.org/Person"
      >
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#737373]">
          <Link href="/" className="hover:text-[#171717] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/about" className="hover:text-[#171717] transition-colors">
            About
          </Link>
          <span>/</span>
          <span className="text-[#171717] font-medium">Ahmed Touqeer Raan</span>
        </nav>

        {/* Executive Hero Card */}
        <header className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-10 shadow-sm">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Portrait Image */}
            <div className="shrink-0 mx-auto md:mx-0">
              <div className="w-52 h-64 sm:w-60 sm:h-76 rounded-2xl overflow-hidden border-2 border-[#E5E5E5] bg-[#171717] shadow-md">
                <img
                  src={siteConfig.founder.imageUrl || "/images/ahmed-touqeer-raan.jpg"}
                  alt="Ahmed Touqeer Raan — Founder & CEO of Brivya Solutions"
                  itemProp="image"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            {/* Executive Identity */}
            <div className="flex-1 space-y-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#F7F7F5] text-xs font-semibold text-[#171717]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Verified Executive Leadership Profile · Brivya Solutions</span>
                </div>

                <h1
                  itemProp="name"
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717]"
                >
                  {siteConfig.founder.name}
                </h1>

                <p itemProp="jobTitle" className="text-base sm:text-lg font-semibold text-[#171717]">
                  {siteConfig.founder.title}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs text-[#737373]">
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-[#171717]" />
                    <span>{siteConfig.founder.experience}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5" itemProp="homeLocation">
                    <MapPin className="w-3.5 h-3.5 text-[#171717]" />
                    <span>{siteConfig.founder.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5" itemProp="alumniOf">
                    <GraduationCap className="w-3.5 h-3.5 text-[#171717]" />
                    <span>BS-IT · Riphah International University</span>
                  </span>
                </div>
              </div>

              <p
                itemProp="description"
                className="text-sm sm:text-base text-[#525252] leading-relaxed"
              >
                {siteConfig.founder.bio}
              </p>

              {/* Quote */}
              <blockquote className="border-l-2 border-[#171717] pl-4 py-1 text-xs sm:text-sm italic text-[#525252] flex items-start gap-2">
                <Quote className="w-4 h-4 text-[#171717] shrink-0 mt-0.5" />
                <span>&ldquo;{siteConfig.founder.quote}&rdquo;</span>
              </blockquote>

              {/* Direct Entity Action Links */}
              <div className="flex flex-wrap gap-3 pt-1">
                <a href={officialCompanyCeoUrl} target="_blank" rel="me noopener noreferrer">
                  <Button variant="primary" size="sm" className="gap-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    <span>Official Brivya Solutions Profile</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </a>
                <a href={siteConfig.company.url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Visit brivyasols.live</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </a>
                <a href="https://github.com/ahmeen2812/ahmeen2812" target="_blank" rel="me noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Code2 className="w-3.5 h-3.5" />
                    <span>GitHub (@ahmeen2812)</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </header>

        {/* Education & Career Experience Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Education Card */}
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#E5E5E5] pb-3">
              <GraduationCap className="w-5 h-5 text-[#171717]" />
              <h2 className="text-lg font-bold text-[#171717]">Education &amp; Academic Credentials</h2>
            </div>
            <div
              className="space-y-2"
              itemProp="alumniOf"
              itemScope
              itemType="https://schema.org/CollegeOrUniversity"
            >
              <div className="text-sm font-bold text-[#171717]">
                {siteConfig.founder.education.degree}
              </div>
              <div className="text-xs sm:text-sm font-medium text-[#525252]" itemProp="name">
                {siteConfig.founder.education.institution}
              </div>
              <div className="text-xs text-[#737373] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>{siteConfig.founder.education.location}</span>
              </div>
              <p className="text-xs text-[#737373] leading-relaxed pt-2">
                Focused on software engineering, data structures, databases, web technologies, cloud computing, and applied artificial intelligence — providing the academic foundation for architecting scalable full-stack SaaS and AI systems.
              </p>
            </div>
          </div>

          {/* Professional Experience Card */}
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-[#E5E5E5] pb-3">
              <Briefcase className="w-5 h-5 text-[#171717]" />
              <h2 className="text-lg font-bold text-[#171717]">Professional Experience</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#171717]">
                    Founder &amp; Chief Executive Officer (CEO)
                  </h3>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F7F7F5] border border-[#E5E5E5] text-[#171717]">
                    Present
                  </span>
                </div>
                <div className="text-xs font-medium text-[#525252]">
                  Brivya Solutions (brivyasols.live) · Sargodha, Punjab, Pakistan
                </div>
                <p className="text-xs text-[#737373] leading-relaxed">
                  Founded Brivya Solutions and lead executive engineering alongside Co-Founder &amp; COO Aqsa Imran — directing technical architecture, proprietary SaaS products (including VideoFlow), AI agents, business automation, MERN/Next.js web applications, Google Workspace Add-ons, and Microsoft Office Add-ins for global clients.
                </p>
              </div>

              <div className="border-t border-[#E5E5E5] pt-3 space-y-1">
                <h3 className="text-sm font-bold text-[#171717]">AI &amp; Full-Stack Engineer</h3>
                <div className="text-xs font-medium text-[#525252]">Addin Expert</div>
                <p className="text-xs text-[#737373] leading-relaxed">
                  Engineered AI-integrated web applications, Microsoft Office &amp; Word Add-ins, Google Workspace extensions, SaaS platforms, and end-to-end backend/frontend architectures.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Selected Projects & Repositories */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#171717]">
                Selected Products, Projects &amp; Repositories
              </h2>
              <p className="text-xs sm:text-sm text-[#737373]">
                Commercial SaaS platforms, AI assistants, and full-stack software built by Ahmed Touqeer Raan.
              </p>
            </div>
            <a
              href="https://github.com/ahmeen2812?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#171717] hover:underline inline-flex items-center gap-1"
            >
              <span>All GitHub Repositories</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedProjects.map((project) => (
              <div
                key={project.name}
                className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#737373] uppercase tracking-wider">
                    <FolderGit2 className="w-3.5 h-3.5 text-[#171717]" />
                    <span>{project.tag}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#171717]">{project.name}</h3>
                  <p className="text-xs text-[#525252] leading-relaxed">{project.description}</p>
                </div>

                <div className="pt-2 border-t border-[#E5E5E5] flex flex-wrap gap-4 text-xs">
                  {project.isInternal ? (
                    <Link
                      href={project.repoUrl}
                      className="font-semibold text-[#171717] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{project.repoLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#171717] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{project.repoLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#737373] hover:text-[#171717] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Live Demo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Full Engineering Stack & AI Expertise */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#171717]">
              Technical Architecture &amp; AI Engineering Matrix
            </h2>
            <p className="text-xs sm:text-sm text-[#737373]">
              Core engineering capabilities across AI systems, full-stack frameworks, productivity extensions, and cloud deployment.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {techDomains.map((domain) => {
              const Icon = domain.icon;
              return (
                <div
                  key={domain.title}
                  className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 space-y-3"
                >
                  <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-2.5">
                    <Icon className="w-4 h-4 text-[#171717]" />
                    <h3 className="font-bold text-sm text-[#171717]">{domain.title}</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#525252] leading-relaxed">
                    {domain.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#171717] font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Official Verified Social Profiles & Links */}
        <section className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#E5E5E5] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#171717]">
                Official Profiles &amp; Verified Channels
              </h2>
              <p className="text-xs sm:text-sm text-[#737373] mt-1">
                Canonical web identity and verified social links for Ahmed Touqeer Raan across Brivya Solutions and developer platforms.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-[#525252]">
              <a
                href={`mailto:${siteConfig.company.email}`}
                className="inline-flex items-center gap-1 hover:text-[#171717]"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{siteConfig.company.email}</span>
              </a>
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                <span>{siteConfig.company.phone}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {officialProfiles.map((profile) => (
              <a
                key={profile.href}
                href={profile.href}
                target="_blank"
                rel="me noopener noreferrer"
                itemProp="sameAs"
                className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-3 group ${
                  profile.primary
                    ? "border-[#171717] bg-[#171717] text-[#FFFFFF] hover:bg-[#262626]"
                    : "border-[#E5E5E5] bg-[#F7F7F5] text-[#171717] hover:border-[#171717] hover:bg-[#FFFFFF]"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{profile.label}</div>
                  <div
                    className={`text-[11px] truncate mt-0.5 ${
                      profile.primary ? "text-[#D4D4D4]" : "text-[#737373]"
                    }`}
                  >
                    {profile.handle}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 shrink-0 opacity-75 group-hover:opacity-100" />
              </a>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
