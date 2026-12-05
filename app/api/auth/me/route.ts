import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth/auth";

export async function GET() {
  try {
    const user = await AuthService.getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({ user });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Auth check failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
