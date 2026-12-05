import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  try {
    const user = await AuthService.requireAdmin();

    const recentLogs = await prisma.securityAuditLog.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true, role: true } },
      },
    });

    const totalEvents = await prisma.securityAuditLog.count();
    const criticalEvents = await prisma.securityAuditLog.count({
      where: { severity: { in: ["HIGH", "CRITICAL"] } },
    });

    const activeSessionsCount = await prisma.session.count({
      where: { expiresAt: { gt: new Date() } },
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalEvents,
        criticalEvents,
        activeSessionsCount,
      },
      logs: recentLogs.map((l) => ({
        id: l.id,
        eventType: l.eventType,
        severity: l.severity,
        ipAddress: l.ipAddress,
        userAgent: l.userAgent,
        details: l.detailsJson ? JSON.parse(l.detailsJson) : null,
        userEmail: l.user?.email || "Anonymous / System",
        createdAt: l.createdAt.toISOString(),
      })),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Unauthorized" }, { status: 403 });
  }
}
