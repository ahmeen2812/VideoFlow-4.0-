import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export async function GET() {
  try {
    const user = await AuthService.requireUser();

    const history = await prisma.downloadHistory.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      history: history.map((h) => ({
        ...h,
        fileSize: h.fileSize ? h.fileSize.toString() : null,
        downloadUrl: h.jobId ? `/api/download/${h.jobId}` : null,
      })),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unauthorized";
    return NextResponse.json({ error: msg }, { status: 401 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await AuthService.requireUser();
    const { id } = await req.json();

    await prisma.downloadHistory.deleteMany({
      where: { id, userId: user.id },
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unauthorized";
    return NextResponse.json({ error: msg }, { status: 401 });
  }
}
