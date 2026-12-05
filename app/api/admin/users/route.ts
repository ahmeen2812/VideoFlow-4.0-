import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export async function GET() {
  try {
    await AuthService.requireAdmin();

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isSuspended: true,
        dailyJobsLimit: true,
        createdAt: true,
        _count: {
          select: {
            downloadJobs: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Access denied";
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function PATCH(req: Request) {
  try {
    await AuthService.requireAdmin();
    const { userId, isSuspended, dailyJobsLimit, role } = await req.json();

    const updateData: Record<string, unknown> = {};
    if (typeof isSuspended === "boolean") updateData.isSuspended = isSuspended;
    if (typeof dailyJobsLimit === "number") updateData.dailyJobsLimit = dailyJobsLimit;
    if (role && (role === "USER" || role === "ADMIN")) updateData.role = role;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update user";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
