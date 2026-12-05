"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { AlertCircle, ArrowLeft, Mail, KeyRound, CheckCircle2, ShieldCheck, HelpCircle } from "lucide-react";
import { siteConfig } from "@/lib/config/site";

function LoginForm() {
  const [authMethod, setAuthMethod] = useState<"otp" | "password">("otp");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam) {
      if (errorParam === "google_not_configured") {
        setError(
          "Google OAuth is not yet configured. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file as instructed in docs/GOOGLE_LOGIN_SETUP.md. You can sign in using Email OTP or Password below."
        );
      } else if (errorParam === "invalid_state") {
        setError("Security state validation failed. Please try signing in again.");
      } else if (errorParam === "account_suspended") {
        setError("This account has been suspended. Please contact support.");
      } else {
        setError(`Login failed: ${errorParam.replace(/_/g, " ")}`);
      }
    }
  }, [searchParams]);

  // Handle password login
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");

      if (data.user?.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error logging in";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Request Email OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send code.");

      setOtpSent(true);
      setSuccessMsg(data.message || "A 6-digit code has been dispatched to your email.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error requesting code";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Verify Email OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed.");

      if (data.user?.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error verifying code";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#F7F7F5]">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#737373] hover:text-[#171717]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Downloader</span>
        </Link>

        <Card className="bg-[#FFFFFF] border-[#E5E5E5] shadow-sm">
          <CardHeader>
            <div className="w-8 h-8 rounded bg-[#171717] flex items-center justify-center text-[#FFFFFF] font-bold text-xs mb-3">
              VF
            </div>
            <h1 className="text-xl font-bold text-[#171717]">Sign In to VideoFlow</h1>
            <p className="text-xs text-[#737373] mt-1">
              Access batch queue history, saved channels, and higher daily download limits.
            </p>

            {/* Auth Method Toggle Tabs */}
            <div className="grid grid-cols-2 gap-1 bg-[#F7F7F5] p-1 rounded-lg border border-[#E5E5E5] mt-4">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod("otp");
                  setError(null);
                }}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-1.5 ${
                  authMethod === "otp"
                    ? "bg-[#FFFFFF] text-[#171717] shadow-sm"
                    : "text-[#737373] hover:text-[#171717]"
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email Code</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod("password");
                  setError(null);
                }}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-1.5 ${
                  authMethod === "password"
                    ? "bg-[#FFFFFF] text-[#171717] shadow-sm"
                    : "text-[#737373] hover:text-[#171717]"
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Password</span>
              </button>
            </div>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-lg text-xs text-[#991C1C] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-xs text-[#166534] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {authMethod === "otp" ? (
              !otpSent ? (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isLoading}
                    className="w-full"
                  >
                    Send Verification Code
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="text-xs text-[#737373] mb-1">
                    Enter the 6-digit code dispatched to <strong className="text-[#171717]">{email}</strong>
                  </div>
                  <Input
                    label="Verification Code (OTP)"
                    type="text"
                    maxLength={6}
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isLoading}
                    className="w-full"
                  >
                    Verify & Sign In
                  </Button>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="w-full text-center text-xs text-[#737373] hover:underline"
                  >
                    Use a different email address
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isLoading}
                  className="w-full"
                >
                  Sign In with Password
                </Button>
              </form>
            )}

            {/* Google Sign-in Alternative */}
            <div className="mt-6 pt-6 border-t border-[#E5E5E5] space-y-3">
              <a
                href="/api/auth/google"
                className="w-full py-2.5 px-4 border border-[#E5E5E5] bg-[#FFFFFF] hover:bg-[#F7F7F5] rounded-lg text-xs font-semibold text-[#171717] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </a>

              <div className="text-center text-xs text-[#737373]">
                Default Administrator:{" "}
                <span className="font-mono text-[#171717]">admin@videoflow.io</span> /{" "}
                <span className="font-mono text-[#171717]">AdminPassword123!</span>
              </div>

              <div className="text-center text-xs text-[#737373]">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-semibold text-[#171717] underline">
                  Create account
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-[85vh] flex items-center justify-center bg-[#F7F7F5]">
          <div className="text-xs text-[#737373]">Loading VideoFlow Sign In...</div>
        </div>
      }
    >
      <LoginForm />
    </React.Suspense>
  );
}
