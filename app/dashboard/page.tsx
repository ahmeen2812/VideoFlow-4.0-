"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle,
  Clock,
  Download,
  Trash2,
  Key,
  User as UserIcon,
  AlertCircle,
  ExternalLink,
  ListOrdered,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PlatformIcon } from "@/components/ui/PlatformIcon";

interface UserStats {
  completedJobs: number;
  activeJobs: number;
  totalFiles: number;
  dailyLimit: number;
}

interface HistoryItem {
  id: string;
  title: string;
  platform: string;
  format: string;
  fileSize?: string | null;
  sourceUrl: string;
  status: string;
  downloadUrl?: string | null;
  createdAt: string;
}

export default function UserDashboardPage() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"history" | "settings">("history");

  // Profile change state
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/stats").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/user/history").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([statsData, historyData]) => {
        if (statsData) setStats(statsData);
        if (historyData?.history) setHistory(historyData.history);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteHistory = async (id: string) => {
    try {
      const res = await fetch("/api/user/history", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setHistory((prev) => prev.filter((h) => h.id !== id));
      }
    } catch {
      // Ignore
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileError(null);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || undefined,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed.");

      setProfileMsg("Profile settings updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error updating profile";
      setProfileError(msg);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E5E5E5] gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#737373] block mb-1">
            Personal Workspace
          </span>
          <h1 className="text-3xl font-bold text-[#171717] tracking-tight">
            User Workspace & History
          </h1>
          <p className="text-sm text-[#737373] mt-1">
            Track your downloaded video history, manage preferences, and view account quotas.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/queue">
            <Button variant="outline" size="md" className="gap-1.5">
              <ListOrdered className="w-4 h-4" />
              <span>Smart Queue</span>
            </Button>
          </Link>

          <Link href="/">
            <Button variant="primary" size="md">
              + New Video Download
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#737373]">
            <span className="text-xs font-semibold uppercase tracking-wider">Subscription Tier</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#171717] text-white uppercase">
              Active
            </span>
          </div>
          <p className="text-2xl font-bold text-[#171717]">Pro Plan</p>
          <div className="flex items-center justify-between pt-1">
            <Link href="/pricing" className="text-xs font-semibold text-[#171717] underline">
              Change Plan
            </Link>
          </div>
        </div>

        <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#737373]">
            <span className="text-xs font-semibold uppercase tracking-wider">Completed Downloads</span>
            <CheckCircle className="w-4 h-4 text-[#15803D]" />
          </div>
          <p className="text-2xl font-bold text-[#171717]">{stats?.completedJobs ?? 0}</p>
          <span className="text-xs text-[#737373]">Daily quota: {stats?.dailyLimit ?? 100}</span>
        </div>

        <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#737373]">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Workers</span>
            <Clock className="w-4 h-4 text-[#A16207]" />
          </div>
          <p className="text-2xl font-bold text-[#171717]">{stats?.activeJobs ?? 0}</p>
          <span className="text-xs text-[#737373]">Up to 5 concurrent streams</span>
        </div>

        <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#737373]">
            <span className="text-xs font-semibold uppercase tracking-wider">Security & Sessions</span>
            <Key className="w-4 h-4 text-[#171717]" />
          </div>
          <p className="text-sm font-bold text-[#171717]">Protected</p>
          <button
            onClick={async () => {
              if (confirm("Log out from all devices?")) {
                await fetch("/api/auth/logout-all", { method: "POST" });
                window.location.href = "/login";
              }
            }}
            className="text-xs text-[#B91C1C] hover:underline block text-left"
          >
            Log Out Everywhere
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-[#E5E5E5]">
        <button
          onClick={() => setActiveTab("history")}
          className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
            activeTab === "history"
              ? "border-[#171717] text-[#171717]"
              : "border-transparent text-[#737373] hover:text-[#171717]"
          }`}
        >
          Download History
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
            activeTab === "settings"
              ? "border-[#171717] text-[#171717]"
              : "border-transparent text-[#737373] hover:text-[#171717]"
          }`}
        >
          Account Settings
        </button>
      </div>

      {/* TAB 1: DOWNLOAD HISTORY */}
      {activeTab === "history" && (
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#171717] uppercase tracking-wider">
              Recent Video Downloads
            </h2>
            <span className="text-xs text-[#737373]">Showing last 50 items</span>
          </div>

          {history.length === 0 ? (
            <div className="p-12 text-center text-[#737373] space-y-3">
              <p className="text-sm">No video download history recorded yet.</p>
              <Link href="/">
                <Button variant="outline" size="sm">
                  Paste Your First Video Link
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F7F5] border-b border-[#E5E5E5] text-[#737373] uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Video Title</th>
                    <th className="px-6 py-3 font-semibold">Platform</th>
                    <th className="px-6 py-3 font-semibold">Format</th>
                    <th className="px-6 py-3 font-semibold">Date</th>
                    <th className="px-6 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {history.map((h) => (
                    <tr key={h.id} className="hover:bg-[#FBFBFA] transition-colors">
                      <td className="px-6 py-4 font-medium text-[#171717] max-w-xs truncate">
                        {h.title}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 capitalize">
                          <PlatformIcon platform={h.platform} size={14} />
                          <span>{h.platform}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono uppercase">{h.format}</td>
                      <td className="px-6 py-4 text-[#737373]">
                        {new Date(h.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {h.sourceUrl && (
                            <Link href={`/?url=${encodeURIComponent(h.sourceUrl)}`}>
                              <button
                                className="p-1.5 hover:bg-[#F2F2F0] rounded text-[#171717]"
                                title="Re-download video"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </Link>
                          )}
                          <button
                            onClick={() => handleDeleteHistory(h.id)}
                            title="Remove from history"
                            className="p-1.5 hover:bg-[#FEF2F2] rounded text-[#B91C1C]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACCOUNT SETTINGS */}
      {activeTab === "settings" && (
        <div className="max-w-2xl bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card p-8 space-y-6">
          <div>
            <h2 className="text-base font-bold text-[#171717]">Security & Profile Details</h2>
            <p className="text-xs text-[#737373] mt-0.5">
              Update your display name or change your login password.
            </p>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full h-10 px-3 border border-[#E5E5E5] rounded text-sm text-[#171717]"
              />
            </div>

            <div className="pt-4 border-t border-[#E5E5E5] space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                Change Password
              </h3>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full h-10 px-3 border border-[#E5E5E5] rounded text-sm text-[#171717]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
                  New Password (min 8 characters)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-10 px-3 border border-[#E5E5E5] rounded text-sm text-[#171717]"
                />
              </div>
            </div>

            {profileMsg && (
              <div className="p-3 bg-[#ECFDF5] border border-[#A7F3D0] rounded text-xs text-[#065F46]">
                {profileMsg}
              </div>
            )}

            {profileError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded text-xs text-[#991C1C]">
                {profileError}
              </div>
            )}

            <Button type="submit" variant="primary" size="md">
              Save Changes
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
