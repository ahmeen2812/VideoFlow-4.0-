import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { EntitlementsEngine } from "@/lib/billing/entitlements";
import { ChannelExplorerService } from "@/lib/explorer/channel-explorer";

export async function POST(req: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser();
    // Verify entitlement: Channel explorer is a premium feature on Pro and Studio plans
    await EntitlementsEngine.assertCanUseChannelExplorer(user?.id);

    const body = await req.json();
    const { channelUrl, maxItems = 30 } = body;

    if (!channelUrl || typeof channelUrl !== "string") {
      return NextResponse.json({ error: "Please enter a valid channel URL." }, { status: 400 });
    }

    const channelData = await ChannelExplorerService.exploreChannel(channelUrl, Number(maxItems));
    return NextResponse.json({ success: true, channel: channelData });
  } catch (err: any) {
    const status = err.message?.includes("premium feature") ? 403 : 500;
    return NextResponse.json({ error: err.message || "Failed to explore channel." }, { status });
  }
}
