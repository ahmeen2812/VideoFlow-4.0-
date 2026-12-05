import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { EntitlementsEngine } from "@/lib/billing/entitlements";
import { ChannelExplorerService } from "@/lib/explorer/channel-explorer";

export async function POST(req: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser();
    // Verify entitlement: Playlist explorer is a premium feature on Pro and Studio plans
    await EntitlementsEngine.assertCanUsePlaylistExplorer(user?.id);

    const body = await req.json();
    const { playlistUrl, maxItems = 50 } = body;

    if (!playlistUrl || typeof playlistUrl !== "string") {
      return NextResponse.json({ error: "Please enter a valid playlist URL." }, { status: 400 });
    }

    const playlistData = await ChannelExplorerService.explorePlaylist(playlistUrl, Number(maxItems));
    return NextResponse.json({ success: true, playlist: playlistData });
  } catch (err: any) {
    const status = err.message?.includes("premium feature") ? 403 : 500;
    return NextResponse.json({ error: err.message || "Failed to explore playlist." }, { status });
  }
}
