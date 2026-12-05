import { PlatformAdapter, PlatformInfo } from "./platform-types";
import { DirectMediaAdapter } from "./direct-media.adapter";
import { YouTubeAdapter } from "./youtube.adapter";
import { VimeoAdapter } from "./vimeo.adapter";
import { RedditAdapter } from "./reddit.adapter";
import { TikTokAdapter } from "./tiktok.adapter";
import { InstagramAdapter } from "./instagram.adapter";
import { FacebookAdapter } from "./facebook.adapter";
import { TwitterAdapter } from "./twitter.adapter";
import { DailymotionAdapter } from "./dailymotion.adapter";
import { PinterestAdapter } from "./pinterest.adapter";

export class PlatformRegistry {
  private static instance: PlatformRegistry;
  private adapters: Map<string, PlatformAdapter> = new Map();

  private constructor() {
    this.register(new DirectMediaAdapter());
    this.register(new YouTubeAdapter());
    this.register(new VimeoAdapter());
    this.register(new RedditAdapter());
    this.register(new TikTokAdapter());
    this.register(new InstagramAdapter());
    this.register(new FacebookAdapter());
    this.register(new TwitterAdapter());
    this.register(new DailymotionAdapter());
    this.register(new PinterestAdapter());
  }

  public static getInstance(): PlatformRegistry {
    if (!PlatformRegistry.instance) {
      PlatformRegistry.instance = new PlatformRegistry();
    }
    return PlatformRegistry.instance;
  }

  public register(adapter: PlatformAdapter): void {
    this.adapters.set(adapter.key, adapter);
  }

  public getAdapter(key: string): PlatformAdapter | undefined {
    return this.adapters.get(key);
  }

  public getAllAdapters(): PlatformAdapter[] {
    return Array.from(this.adapters.values());
  }

  public getAllPlatformInfos(): PlatformInfo[] {
    return this.getAllAdapters().map((adapter) => adapter.getInfo());
  }

  public findMatchingAdapter(url: string): PlatformAdapter | null {
    // 1. First test specific branded platforms
    for (const [key, adapter] of Array.from(this.adapters.entries())) {
      if (key !== "direct" && adapter.matches(url)) {
        return adapter;
      }
    }

    // 2. Check if it matches direct media file extensions
    const directAdapter = this.adapters.get("direct");
    if (directAdapter && directAdapter.matches(url)) {
      return directAdapter;
    }

    return null;
  }
}

export const platformRegistry = PlatformRegistry.getInstance();
