import { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = siteConfig.app.url;
  const privatePaths = ["/admin", "/dashboard", "/api/", "/login", "/register", "/queue"];
  const allowedPublic = ["/", "/leadership/ahmed-touqeer-raan", "/about", "/llms.txt"];

  const aiAndSearchBots = [
    "*",
    "Googlebot",
    "Google-Extended",
    "GoogleOther",
    "Bingbot",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-Web",
    "Anthropic-AI",
    "PerplexityBot",
    "Perplexity-User",
    "Applebot",
    "Applebot-Extended",
    "CCBot",
    "DuckAssistBot",
    "Meta-ExternalAgent",
    "Amazonbot",
    "cohere-ai",
  ];

  return {
    rules: aiAndSearchBots.map((bot) => ({
      userAgent: bot,
      allow: bot === "*" ? allowedPublic : "/",
      disallow: privatePaths,
    })),
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
