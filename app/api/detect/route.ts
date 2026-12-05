import { NextResponse } from "next/server";
import { DownloaderEngine } from "@/lib/downloader/downloader-engine";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "A video link is required." }, { status: 400 });
    }

    const result = await DownloaderEngine.analyzeUrl(url);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          platform: result.platform,
          platformName: result.platformName,
          error: result.error || "Unable to inspect the provided video link.",
          isSsrfSafe: result.isSsrfSafe,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      platform: result.platform,
      platformName: result.platformName,
      media: result.media,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to analyze URL.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
