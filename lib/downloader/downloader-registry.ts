import { PlatformKey } from "./downloader-types";

export interface PlatformMetadataConfig {
  key: PlatformKey;
  name: string;
  domains: string[];
  patterns: RegExp[];
  brandColor: string;
}

export const SUPPORTED_PLATFORMS: PlatformMetadataConfig[] = [
  {
    key: "youtube",
    name: "YouTube",
    domains: ["youtube.com", "youtu.be", "m.youtube.com"],
    patterns: [
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i,
      /youtube\.com\/shorts\/([^"&?\/\s]{11})/i,
      /youtube\.com\/playlist\?list=([^"&?\/\s]+)/i,
    ],
    brandColor: "#FF0000",
  },
  {
    key: "tiktok",
    name: "TikTok",
    domains: ["tiktok.com", "vm.tiktok.com"],
    patterns: [/tiktok\.com\/@[^/]+\/video\/(\d+)/i, /vm\.tiktok\.com\/([a-zA-Z0-9]+)/i],
    brandColor: "#000000",
  },
  {
    key: "instagram",
    name: "Instagram",
    domains: ["instagram.com", "instagr.am"],
    patterns: [/instagram\.com\/(?:p|reel|tv)\/([a-zA-Z0-9_-]+)/i],
    brandColor: "#E4405F",
  },
  {
    key: "facebook",
    name: "Facebook",
    domains: ["facebook.com", "fb.watch", "fb.com"],
    patterns: [
      /facebook\.com\/.*\/videos\/(\d+)/i,
      /facebook\.com\/watch\/\?v=(\d+)/i,
      /facebook\.com\/reel\/(\d+)/i,
      /fb\.watch\/([a-zA-Z0-9_-]+)/i,
    ],
    brandColor: "#1877F2",
  },
  {
    key: "twitter",
    name: "X (Twitter)",
    domains: ["twitter.com", "x.com"],
    patterns: [/(?:twitter|x)\.com\/.+\/status\/(\d+)/i],
    brandColor: "#000000",
  },
  {
    key: "reddit",
    name: "Reddit",
    domains: ["reddit.com", "redd.it", "v.redd.it"],
    patterns: [/reddit\.com\/r\/[^\/]+\/comments\/([a-zA-Z0-9]+)/i, /redd\.it\/([a-zA-Z0-9]+)/i],
    brandColor: "#FF4500",
  },
  {
    key: "vimeo",
    name: "Vimeo",
    domains: ["vimeo.com", "player.vimeo.com"],
    patterns: [/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/[^\/]*\/videos\/|album\/(?:\d+\/)?video\/|video\/|)(\d+)/i],
    brandColor: "#1AB7EA",
  },
  {
    key: "dailymotion",
    name: "Dailymotion",
    domains: ["dailymotion.com", "dai.ly"],
    patterns: [/dailymotion\.com\/video\/([a-zA-Z0-9]+)/i, /dai\.ly\/([a-zA-Z0-9]+)/i],
    brandColor: "#0066DC",
  },
  {
    key: "pinterest",
    name: "Pinterest",
    domains: ["pinterest.com", "pin.it"],
    patterns: [/pinterest\.com\/pin\/(\d+)/i, /pin\.it\/([a-zA-Z0-9]+)/i],
    brandColor: "#BD081C",
  },
  {
    key: "direct",
    name: "Direct Media",
    domains: [],
    patterns: [/\.(mp4|webm|mov|m4v|mkv|mp3|ogg|wav)(\?.*)?$/i],
    brandColor: "#171717",
  },
];
