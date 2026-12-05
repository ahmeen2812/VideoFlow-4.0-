import { describe, it, expect } from "vitest";
import { platformRegistry } from "@/lib/platforms/platform-registry";

describe("Platform Adapters & Registry", () => {
  it("should match YouTube URLs and extract media ID", () => {
    const adapter = platformRegistry.findMatchingAdapter("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(adapter).toBeDefined();
    expect(adapter?.key).toBe("youtube");
    expect(adapter?.extractMediaId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");

    // Short youtu.be link
    const shortAdapter = platformRegistry.findMatchingAdapter("https://youtu.be/dQw4w9WgXcQ");
    expect(shortAdapter?.key).toBe("youtube");
    expect(shortAdapter?.extractMediaId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");

    // Shorts link
    expect(adapter?.extractMediaId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("should match Vimeo URLs and extract ID", () => {
    const adapter = platformRegistry.findMatchingAdapter("https://vimeo.com/76979871");
    expect(adapter?.key).toBe("vimeo");
    expect(adapter?.extractMediaId("https://vimeo.com/76979871")).toBe("76979871");
  });

  it("should match TikTok URLs", () => {
    const adapter = platformRegistry.findMatchingAdapter("https://www.tiktok.com/@tiktok/video/7106594312292453675");
    expect(adapter?.key).toBe("tiktok");
    expect(adapter?.extractMediaId("https://www.tiktok.com/@tiktok/video/7106594312292453675")).toBe(
      "7106594312292453675"
    );
  });

  it("should match Reddit URLs", () => {
    const adapter = platformRegistry.findMatchingAdapter("https://www.reddit.com/r/videos/comments/abc1234/test_post/");
    expect(adapter?.key).toBe("reddit");
    expect(adapter?.extractMediaId("https://www.reddit.com/r/videos/comments/abc1234/test_post/")).toBe("abc1234");
  });

  it("should match Dailymotion URLs", () => {
    const adapter = platformRegistry.findMatchingAdapter("https://www.dailymotion.com/video/x7tgad0");
    expect(adapter?.key).toBe("dailymotion");
    expect(adapter?.extractMediaId("https://www.dailymotion.com/video/x7tgad0")).toBe("x7tgad0");
  });

  it("should match Direct Media URLs", () => {
    const adapter = platformRegistry.findMatchingAdapter("https://example.com/assets/sample_video.mp4");
    expect(adapter?.key).toBe("direct");
    expect(adapter?.getInfo().integrationStatus).toBe("FULLY_SUPPORTED");
  });

  it("should return accurate integration statuses without false promises", () => {
    const yt = platformRegistry.getAdapter("youtube");
    expect(yt?.getInfo().integrationStatus).toBe("METADATA_AND_PREVIEW");

    const direct = platformRegistry.getAdapter("direct");
    expect(direct?.getInfo().integrationStatus).toBe("FULLY_SUPPORTED");
  });
});
