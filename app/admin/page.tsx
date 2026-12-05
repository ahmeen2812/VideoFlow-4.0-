"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Users,
  Activity,
  Server,
  Settings as SettingsIcon,
  CheckCircle,
  AlertTriangle,
  Clock,
  RefreshCw,
  Search,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PlatformIcon } from "@/components/ui/PlatformIcon";

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "jobs" | "platforms" | "settings" | "security">("overview");
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [platforms, setPlatforms] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [securityData, setSecurityData] = useState<any>(null);
  const [searchUser, setSearchUser] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSecurity = async () => {
    try {
      const res = await fetch("/api/admin/security");
      const data = await res.json();
      if (res.ok) setSecurityData(data);
    } catch {}
  };

  const fetchOverview = async () => {
    try {
      const res = await fetch("/api/admin/overview");
      if (!res.ok) throw new Error("Admin access denied.");
      const data = await res.json();
      setOverview(data);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok) setUsers(data.users || []);
    } catch {}
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/admin/jobs");
      const data = await res.json();
      if (res.ok) setJobs(data.jobs || []);
    } catch {}
  };

  const fetchPlatforms = async () => {
    try {
      const res = await fetch("/api/admin/platforms");
      const data = await res.json();
      if (res.ok) setPlatforms(data.platforms || []);
    } catch {}
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (res.ok) setSettings(data.settings || []);
    } catch {}
  };

  useEffect(() => {
    Promise.all([fetchOverview(), fetchUsers(), fetchJobs(), fetchPlatforms(), fetchSettings(), fetchSecurity()]).finally(() =>
      setLoading(false)
    );
  }, []);

  const handleToggleUserSuspension = async (userId: string, isSuspended: boolean) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isSuspended: !isSuspended }),
      });
      if (res.ok) fetchUsers();
    } catch {}
  };

  const handleTogglePlatform = async (platformKey: string, isEnabled: boolean) => {
    try {
      const res = await fetch("/api/admin/platforms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platformKey, isEnabled: !isEnabled }),
      });
      if (res.ok) fetchPlatforms();
    } catch {}
  };

  const handleUpdateSetting = async (key: string, value: string) => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      if (res.ok) fetchSettings();
    } catch {}
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
      (u.name && u.name.toLowerCase().includes(searchUser.toLowerCase()))
  );

  if (error) {
    return (
      <div className="max-w-md mx-auto my-24 p-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-[#171717]">Access Restricted</h2>
        <p className="text-xs text-[#737373]">
          Administrative privileges required. Please sign in with an administrator account (e.g. admin@videoflow.io).
        </p>
        <Button variant="primary" size="md" onClick={() => (window.location.href = "/login")}>
          Go to Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E5E5E5] gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#15803D]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
              System Administration
            </span>
          </div>
          <h1 className="text-3xl font-bold text-[#171717] tracking-tight mt-1">
            Admin Operations Center
          </h1>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setLoading(true);
            Promise.all([fetchOverview(), fetchUsers(), fetchJobs(), fetchPlatforms(), fetchSettings()]).finally(
              () => setLoading(false)
            );
          }}
          className="gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Telemetry</span>
        </Button>
      </div>

      {/* Overview Stat Cards */}
      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-subtle space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Registered Users</span>
            <p className="text-2xl font-bold text-[#171717]">{overview.totalUsers}</p>
          </div>
          <div className="p-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-subtle space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Download Requests</span>
            <p className="text-2xl font-bold text-[#171717]">{overview.totalJobs}</p>
          </div>
          <div className="p-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-subtle space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D]">Successful Downloads</span>
            <p className="text-2xl font-bold text-[#15803D]">{overview.completedJobs}</p>
          </div>
          <div className="p-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-subtle space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B91C1C]">Failed / Restricted</span>
            <p className="text-2xl font-bold text-[#B91C1C]">{overview.failedJobs}</p>
          </div>
        </div>
      )}

      {/* Admin Nav Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E5E5E5] overflow-x-auto pb-2">
        {[
          { key: "overview", label: "Overview & Health", icon: Activity },
          { key: "users", label: `Users (${users.length})`, icon: Users },
          { key: "jobs", label: `Download Requests (${jobs.length})`, icon: Clock },
          { key: "platforms", label: `Platform Integrations (${platforms.length})`, icon: Server },
          { key: "settings", label: "Limits & Settings", icon: SettingsIcon },
          { key: "security", label: `Security Logs (${securityData?.stats?.totalEvents ?? 0})`, icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          const isAct = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                isAct
                  ? "bg-[#171717] text-[#FFFFFF]"
                  : "bg-[#FFFFFF] text-[#737373] hover:text-[#171717] border border-[#E5E5E5]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card space-y-4">
            <h3 className="font-bold text-sm text-[#171717] uppercase tracking-wider">
              Download Engine Health
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-[#E5E5E5]">
                <span className="text-[#737373]">SSRF Security Guard:</span>
                <span className="text-[#15803D] font-semibold">ACTIVE (RFC 1918 + Cloud Metadata Block)</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E5E5E5]">
                <span className="text-[#737373]">Live Streaming Muxing:</span>
                <span className="text-[#15803D] font-semibold">ACTIVE (In-Memory FFmpeg Pipe)</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E5E5E5]">
                <span className="text-[#737373]">Server Disk Storage:</span>
                <span className="text-[#15803D] font-semibold">Zero Permanent Files (Browser Native)</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#737373]">Extraction Engine:</span>
                <span className="font-mono font-semibold">Multi-Provider (Native APIs + yt-dlp 2026)</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card space-y-4">
            <h3 className="font-bold text-sm text-[#171717] uppercase tracking-wider">
              Platform Integration Overview
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-[#E5E5E5]">
                <span className="text-[#737373]">Direct Media Streams:</span>
                <span className="text-[#15803D] font-semibold">Fully Supported</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E5E5E5]">
                <span className="text-[#737373]">YouTube Discovery & Streams:</span>
                <span className="text-[#15803D] font-semibold">Fully Supported</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E5E5E5]">
                <span className="text-[#737373]">Vimeo & Dailymotion:</span>
                <span className="text-[#15803D] font-semibold">Fully Supported</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#737373]">Authenticated Networks:</span>
                <span className="text-[#B45309] font-semibold">Configurable in Platform Tab</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USERS */}
      {activeTab === "users" && (
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card overflow-hidden space-y-4">
          <div className="p-4 border-b border-[#E5E5E5] flex items-center justify-between gap-4">
            <div className="relative w-full max-w-xs">
              <Search className="w-4 h-4 text-[#737373] absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search email or name..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="w-full h-9 pl-9 pr-3 text-xs border border-[#E5E5E5] rounded"
              />
            </div>
            <span className="text-xs text-[#737373]">{filteredUsers.length} users registered</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F5] border-b border-[#E5E5E5] text-[#737373] uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                  <th className="px-6 py-3 font-semibold">Downloads</th>
                  <th className="px-6 py-3 font-semibold">Daily Limit</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FBFBFA]">
                    <td className="px-6 py-4 font-medium text-[#171717]">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#F2F2F0]">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono">{u._count?.downloadJobs || 0}</td>
                    <td className="px-6 py-4 font-mono">{u.dailyJobsLimit}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          u.isSuspended ? "bg-[#FEF2F2] text-[#B91C1C]" : "bg-[#ECFDF5] text-[#065F46]"
                        }`}
                      >
                        {u.isSuspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleUserSuspension(u.id, u.isSuspended)}
                        className={`text-xs font-semibold ${
                          u.isSuspended ? "text-[#15803D]" : "text-[#B91C1C]"
                        }`}
                      >
                        {u.isSuspended ? "Restore" : "Suspend"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: JOBS */}
      {activeTab === "jobs" && (
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E5E5]">
            <h3 className="font-bold text-xs uppercase tracking-wider text-[#171717]">
              Recent Download Requests
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F5] border-b border-[#E5E5E5] text-[#737373] uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-semibold">ID</th>
                  <th className="px-6 py-3 font-semibold">User</th>
                  <th className="px-6 py-3 font-semibold">Platform</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">URL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-[#FBFBFA]">
                    <td className="px-6 py-3 font-mono text-[11px] text-[#737373]">
                      {j.id.slice(0, 8)}...
                    </td>
                    <td className="px-6 py-3">{j.userEmail}</td>
                    <td className="px-6 py-3 capitalize">{j.platform}</td>
                    <td className="px-6 py-3 font-mono font-semibold">{j.status}</td>
                    <td className="px-6 py-3 max-w-xs truncate text-[#737373]">{j.url}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PLATFORMS */}
      {activeTab === "platforms" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {platforms.map((p) => (
            <div key={p.id} className="p-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PlatformIcon platform={p.platformKey} size={22} />
                  <span className="font-bold text-sm text-[#171717]">{p.name}</span>
                </div>
                <button
                  onClick={() => handleTogglePlatform(p.platformKey, p.isEnabled)}
                  className={`text-xs font-semibold px-2.5 py-1 rounded border ${
                    p.isEnabled
                      ? "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]"
                      : "bg-[#F2F2F0] text-[#737373] border-[#E5E5E5]"
                  }`}
                >
                  {p.isEnabled ? "Enabled" : "Disabled"}
                </button>
              </div>

              <div className="text-xs space-y-1 text-[#737373]">
                <div>Auth Mode: <span className="font-mono font-semibold text-[#171717]">{p.authType}</span></div>
                <div>Status: <span className="font-semibold text-[#15803D]">{p.status}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: SETTINGS */}
      {activeTab === "settings" && (
        <div className="max-w-3xl bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-card p-8 space-y-6">
          <div>
            <h3 className="text-base font-bold text-[#171717]">Downloader Usage Limits</h3>
            <p className="text-xs text-[#737373]">
              Configure user daily download quotas and system concurrency limits.
            </p>
          </div>

          <div className="space-y-4">
            {settings.map((s) => (
              <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 border border-[#E5E5E5] rounded-lg">
                <div>
                  <span className="font-mono font-semibold text-xs text-[#171717]">{s.key}</span>
                  <p className="text-[11px] text-[#737373]">{s.description}</p>
                </div>
                <input
                  type="text"
                  defaultValue={s.value}
                  onBlur={(e) => handleUpdateSetting(s.key, e.target.value)}
                  className="w-32 h-8 px-2 border border-[#E5E5E5] rounded text-xs font-mono"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SECURITY AUDIT LOGS */}
      {activeTab === "security" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Total Security Events</span>
              <p className="text-2xl font-bold text-[#171717]">{securityData?.stats?.totalEvents ?? 0}</p>
            </div>
            <div className="p-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B91C1C]">High / Critical Threats</span>
              <p className="text-2xl font-bold text-[#B91C1C]">{securityData?.stats?.criticalEvents ?? 0}</p>
            </div>
            <div className="p-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D]">Active Authenticated Sessions</span>
              <p className="text-2xl font-bold text-[#15803D]">{securityData?.stats?.activeSessionsCount ?? 0}</p>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-wider text-[#171717]">
                Live Threat & Audit Log
              </h3>
              <span className="text-xs text-[#737373]">Last 50 recorded security actions</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#F7F7F5] text-[#737373]">
                    <th className="py-2.5 px-4 font-semibold">Event Type</th>
                    <th className="py-2.5 px-4 font-semibold">Severity</th>
                    <th className="py-2.5 px-4 font-semibold">User</th>
                    <th className="py-2.5 px-4 font-semibold">IP Address</th>
                    <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5] text-[#171717]">
                  {(securityData?.logs || []).map((log: any) => (
                    <tr key={log.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-2.5 px-4 font-mono font-semibold">{log.eventType}</td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.severity === "CRITICAL" || log.severity === "HIGH"
                              ? "bg-rose-100 text-rose-800"
                              : log.severity === "MEDIUM"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {log.severity}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-mono">{log.userEmail}</td>
                      <td className="py-2.5 px-4 font-mono text-[#737373]">{log.ipAddress || "—"}</td>
                      <td className="py-2.5 px-4 text-[#737373]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {(!securityData?.logs || securityData.logs.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#737373]">
                        No security audit logs recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
