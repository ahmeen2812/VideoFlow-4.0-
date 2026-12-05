import { NextResponse } from "next/server";
import { OfficialApiProvider } from "@/lib/providers/official-api-provider";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const region = searchParams.get("region") || "PK"; // Default to Pakistan
    const category = searchParams.get("category") || "all";

    const categoryMap: Record<string, string> = {
      music: "10",
      entertainment: "24",
      gaming: "20",
      sports: "17",
      technology: "28",
      education: "27",
      comedy: "23",
      film: "1",
    };

    const categoryId = categoryMap[category.toLowerCase()];
    const videos = await OfficialApiProvider.fetchPopularVideos(region, categoryId);

    // Curated popular playlists
    const popularPlaylists = [
      {
        id: "PLrEnWoR732-B41Ny0y19L0uQ_q9YpQ0_y",
        title: "Top Hits & Music Spotlight",
        thumbnail: "https://i.ytimg.com/vi/kJQP7kiw5Fk/hqdefault.jpg",
        videoCount: 50,
        channelTitle: "Global Music Collective",
        url: "https://www.youtube.com/playlist?list=PLrEnWoR732-B41Ny0y19L0uQ_q9YpQ0_y",
      },
      {
        id: "PLgzTt0k8mXzEk586ze4BjvDXRko7cT",
        title: "Trending Gaming Highlights",
        thumbnail: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        videoCount: 35,
        channelTitle: "Esports & Gaming",
        url: "https://www.youtube.com/playlist?list=PLgzTt0k8mXzEk586ze4BjvDXRko7cT",
      },
      {
        id: "PL3oW2tjiIxvQ1rW1B28n_wz_qF_Xp1a",
        title: "Nature & Science Documentaries",
        thumbnail: "https://i.ytimg.com/vi/9bZkp7q19f0/hqdefault.jpg",
        videoCount: 24,
        channelTitle: "Earth & Discovery",
        url: "https://www.youtube.com/playlist?list=PL3oW2tjiIxvQ1rW1B28n_wz_qF_Xp1a",
      },
    ];

    return NextResponse.json({
      success: true,
      region,
      category,
      videos,
      popularPlaylists,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load discover items.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
