import { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.app.url;
  const now = new Date();

  const publicRoutes = [
    { url: "", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/youtube-downloader", priority: 0.9, changeFrequency: "daily" as const },
    { url: "/youtube-shorts-downloader", priority: 0.9, changeFrequency: "daily" as const },
    { url: "/instagram-downloader", priority: 0.9, changeFrequency: "daily" as const },
    { url: "/instagram-reels-downloader", priority: 0.9, changeFrequency: "daily" as const },
    { url: "/tiktok-downloader", priority: 0.9, changeFrequency: "daily" as const },
    { url: "/facebook-video-downloader", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/facebook-reels-downloader", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/x-video-downloader", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/twitter-video-downloader", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/reddit-video-downloader", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/pinterest-video-downloader", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/vimeo-downloader", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/dailymotion-downloader", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/discover", priority: 0.85, changeFrequency: "daily" as const },
    { url: "/how-it-works", priority: 0.7, changeFrequency: "monthly" as const },
    { url: "/features", priority: 0.7, changeFrequency: "monthly" as const },
    { url: "/pricing", priority: 0.85, changeFrequency: "weekly" as const },
    { url: "/leadership/ahmed-touqeer-raan", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { url: "/contact", priority: 0.6, changeFrequency: "monthly" as const },
    { url: "/faq", priority: 0.7, changeFrequency: "monthly" as const },
    { url: "/privacy", priority: 0.5, changeFrequency: "yearly" as const },
    { url: "/terms", priority: 0.5, changeFrequency: "yearly" as const },
    { url: "/copyright", priority: 0.5, changeFrequency: "yearly" as const },
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route.url}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
