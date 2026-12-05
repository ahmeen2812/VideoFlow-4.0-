import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export async function GET() {
  try {
    await AuthService.requireAdmin();

    const jobs = await prisma.downloadJob.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { email: true, name: true },
        },
      },
    });

    return NextResponse.json({
      jobs: jobs.map((j) => ({
        ...j,
        outputFileSize: j.outputFileSize ? j.outputFileSize.toString() : null,
        userEmail: j.user?.email || (j.guestId ? `Guest (${j.guestId.slice(0, 8)})` : "Anonymous"),
      })),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Access denied";
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function DELETE(req: Request) {
  try {
    await AuthService.requireAdmin();
    const { jobId } = await req.json();

    await prisma.downloadJob.delete({ where: { id: jobId } });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete job";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
