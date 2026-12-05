"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, User, ShieldCheck, LogOut, Compass, ListOrdered } from "lucide-react";
import { Button } from "../ui/Button";

interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  };

  const navLinks = [
    { href: "/", label: "Downloader" },
    { href: "/discover", label: "Discover" },
    { href: "/queue", label: "Queue" },
    { href: "/pricing", label: "Pricing" },
    { href: "/features", label: "Features" },
    { href: "/about", label: "About" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E5E5] bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded bg-[#171717] flex items-center justify-center text-[#FFFFFF] font-bold text-sm tracking-tight transition-transform group-hover:scale-105">
            VF
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-base text-[#171717] tracking-tight leading-none">
              VideoFlow
            </span>
            <span className="text-[10px] text-[#737373] uppercase tracking-wider font-medium">
              Universal Video Downloader
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-[#171717] ${
                pathname === link.href ? "text-[#171717]" : "text-[#737373]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              {user.role === "ADMIN" && (
                <Link href="/admin">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin</span>
                  </Button>
                </Link>
              )}
              <Link href="/dashboard">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <User className="w-4 h-4" />
                  <span>Dashboard</span>
                </Button>
              </Link>
              <button
                onClick={handleLogout}
                title="Log out"
                className="p-2 text-[#737373] hover:text-[#171717] transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log In
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm" className="gap-1">
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-[#171717] hover:bg-[#F2F2F0] rounded transition-colors"
            aria-label="Toggle navigation"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden border-b border-[#E5E5E5] bg-[#FFFFFF] px-4 pt-2 pb-6 space-y-3">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="px-3 py-2 rounded text-sm font-medium text-[#171717] hover:bg-[#F7F7F5]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E5E5E5] flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3 py-1 text-xs text-[#737373] font-medium">
                  Signed in as {user.email}
                </div>
                {user.role === "ADMIN" && (
                  <Link href="/admin" onClick={() => setIsOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Operations</span>
                    </Button>
                  </Link>
                )}
                <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                  <Button variant="secondary" size="sm" className="w-full justify-start gap-2">
                    <User className="w-4 h-4" />
                    <span>User Workspace</span>
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="w-full justify-start gap-2 text-[#B91C1C]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link href="/login" onClick={() => setIsOpen(false)}>
                  <Button variant="outline" size="md" className="w-full">
                    Log In
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setIsOpen(false)}>
                  <Button variant="primary" size="md" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
