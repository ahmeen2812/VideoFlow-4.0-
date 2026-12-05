import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export async function GET() {
  try {
    await AuthService.requireAdmin();

    const platforms = await prisma.platformIntegration.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ platforms });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Access denied";
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function PATCH(req: Request) {
  try {
    await AuthService.requireAdmin();
    const { platformKey, isEnabled, status, authType } = await req.json();

    const updateData: Record<string, unknown> = {};
    if (typeof isEnabled === "boolean") updateData.isEnabled = isEnabled;
    if (status) updateData.status = status;
    if (authType) updateData.authType = authType;

    const platform = await prisma.platformIntegration.update({
      where: { platformKey },
      data: updateData,
    });

    return NextResponse.json({ success: true, platform });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update platform";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
