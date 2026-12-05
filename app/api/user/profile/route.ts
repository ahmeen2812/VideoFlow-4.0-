import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { AuthService } from "@/lib/auth/auth";

export async function PUT(req: Request) {
  try {
    const user = await AuthService.requireUser();
    const { name, currentPassword, newPassword } = await req.json();

    const dataToUpdate: Record<string, string> = {};

    if (name) {
      dataToUpdate.name = name.trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: "Current password is required to change password." }, { status: 400 });
      }

      const fullUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (!fullUser) {
        return NextResponse.json({ error: "User not found." }, { status: 404 });
      }

      if (!fullUser.passwordHash) {
        return NextResponse.json({ error: "Password changes are not applicable for external or OTP accounts." }, { status: 400 });
      }

      const valid = await AuthService.comparePassword(currentPassword, fullUser.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "Incorrect current password." }, { status: 400 });
      }

      if (newPassword.length < 8) {
        return NextResponse.json({ error: "New password must be at least 8 characters long." }, { status: 400 });
      }

      dataToUpdate.passwordHash = await AuthService.hashPassword(newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: dataToUpdate,
      select: { id: true, email: true, name: true, role: true },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Profile update failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
