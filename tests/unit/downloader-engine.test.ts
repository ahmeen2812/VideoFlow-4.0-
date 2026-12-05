import { describe, it, expect } from "vitest";
import { DownloaderEngine } from "@/lib/downloader/downloader-engine";
import { FormatResolver } from "@/lib/downloader/format-resolver";

describe("Downloader Engine & Format Resolver", () => {
  it("should identify Direct MP4 URLs and resolve qualities", async () => {
    const res = await DownloaderEngine.analyzeUrl(
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
    );
    expect(res.isSsrfSafe).toBe(true);
    expect(res.platform).toBe("direct");
    expect(res.media).toBeDefined();
    expect(res.media?.canDownload).toBe(true);
    expect(res.media?.qualities.length).toBeGreaterThan(0);
  }, 15000);

  it("should accurately resolve separate video & audio formats into standard resolutions", () => {
    const rawFormats = [
      {
        format_id: "137",
        ext: "mp4",
        height: 1080,
        width: 1920,
        fps: 30,
        vcodec: "avc1.640028",
        acodec: "none",
        url: "https://example.com/video_1080p.mp4",
        tbr: 4500,
      },
      {
        format_id: "136",
        ext: "mp4",
        height: 720,
        width: 1280,
        fps: 30,
        vcodec: "avc1.4d401f",
        acodec: "none",
        url: "https://example.com/video_720p.mp4",
        tbr: 2200,
      },
      {
        format_id: "140",
        ext: "m4a",
        acodec: "mp4a.40.2",
        vcodec: "none",
        url: "https://example.com/audio.m4a",
        tbr: 128,
      },
    ];

    const resolved = FormatResolver.resolveQualities(rawFormats);

    expect(resolved.length).toBeGreaterThanOrEqual(2);

    const f1080 = resolved.find((r) => r.qualityScore === 1080);
    expect(f1080).toBeDefined();
    expect(f1080?.requiresMuxing).toBe(true);
    expect(f1080?.audioStreamUrl).toBe("https://example.com/audio.m4a");

    const f720 = resolved.find((r) => r.qualityScore === 720);
    expect(f720).toBeDefined();

    const audioOnly = resolved.find((r) => r.format === "mp3");
    expect(audioOnly).toBeDefined();
    expect(audioOnly?.audioStreamUrl).toBe("https://example.com/audio.m4a");
  });

  it("should block SSRF attempts when analyzing URLs", async () => {
    const res = await DownloaderEngine.analyzeUrl("http://127.0.0.1:8080/exploit.mp4");
    expect(res.isSsrfSafe).toBe(false);
    expect(res.success).toBe(false);
  });

  it("should accurately identify various supported platform URLs", () => {
    const registry = DownloaderEngine.getSupportedPlatforms();
    expect(registry.length).toBeGreaterThanOrEqual(10);

    const ytMatch = DownloaderEngine.detectPlatform("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(ytMatch?.key).toBe("youtube");

    const ttMatch = DownloaderEngine.detectPlatform("https://www.tiktok.com/@creator/video/71234567890");
    expect(ttMatch?.key).toBe("tiktok");

    const igMatch = DownloaderEngine.detectPlatform("https://www.instagram.com/reel/C1234567890/");
    expect(igMatch?.key).toBe("instagram");

    const vmMatch = DownloaderEngine.detectPlatform("https://vimeo.com/76979871");
    expect(vmMatch?.key).toBe("vimeo");

    const rdMatch = DownloaderEngine.detectPlatform("https://www.reddit.com/r/videos/comments/abcde/cool_video/");
    expect(rdMatch?.key).toBe("reddit");
  });

  it("should prefer direct HTTPS H.264 streams over m3u8_native manifests to prevent stream stalls", () => {
    const rawFormats = [
      {
        format_id: "232",
        ext: "mp4",
        height: 720,
        width: 1280,
        protocol: "m3u8_native",
        vcodec: "avc1.4D401F",
        acodec: "none",
        url: "https://manifest.googlevideo.com/api/manifest/hls_playlist/index.m3u8",
        tbr: 1500,
      },
      {
        format_id: "136",
        ext: "mp4",
        height: 720,
        width: 1280,
        protocol: "https",
        vcodec: "avc1.4D401F",
        acodec: "none",
        url: "https://rr8.googlevideo.com/videoplayback?itag=136",
        tbr: 993,
      },
      {
        format_id: "140",
        ext: "m4a",
        protocol: "https",
        acodec: "mp4a.40.2",
        vcodec: "none",
        url: "https://rr8.googlevideo.com/videoplayback?itag=140",
        tbr: 129,
      },
    ];

    const resolved = FormatResolver.resolveQualities(rawFormats);
    const f720 = resolved.find((r) => r.qualityScore === 720);
    expect(f720).toBeDefined();
    expect(f720?.videoStreamUrl).toBe("https://rr8.googlevideo.com/videoplayback?itag=136");
  });
});
