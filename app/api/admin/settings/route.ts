import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export async function GET() {
  try {
    await AuthService.requireAdmin();

    const settings = await prisma.systemSetting.findMany({
      orderBy: { key: "asc" },
    });

    return NextResponse.json({ settings });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Access denied";
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function PUT(req: Request) {
  try {
    await AuthService.requireAdmin();
    const { key, value } = await req.json();

    const setting = await prisma.systemSetting.update({
      where: { key },
      data: { value: String(value) },
    });

    return NextResponse.json({ success: true, setting });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update setting";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
