import { NextRequest, NextResponse } from "next/server";
import { OtpService } from "@/lib/auth/otp";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || req.ip || "127.0.0.1";
  const userAgent = req.headers.get("user-agent") || "";

  try {
    const body = await req.json();
    const { email } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const res = await OtpService.createAndSendOtp(email, ip, userAgent);
    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: 429 });
    }

    return NextResponse.json({
      success: true,
      message: "A 6-digit verification code has been dispatched to your email.",
    });
  } catch (err: any) {
    console.error("[OTP Request Error]:", err);
    return NextResponse.json({ error: "Failed to dispatch verification code." }, { status: 500 });
  }
}
