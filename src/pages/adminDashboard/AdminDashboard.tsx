import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Activity,
  CheckCircle2,
  Code,
  Eye,
  Monitor,
  MoreHorizontal,
  Network,
  Plus,
  RefreshCw,
  Server,
  Users,
  WifiOff,
  XCircle,
  Zap,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AdminSidebar } from "@/shared/ui/admin/components/AdminSidebar";
import { TopBar } from "@/shared/ui/admin/components/TopBar";
import { StatusBadge } from "@/pages/adminDashboard/components/StatusBadge";
import { TypeBadge } from "@/pages/adminDashboard/components/TypeBadge";
import { EnvStatusDot } from "@/pages/adminDashboard/components/EnvStatusDot";
import { NotifIcon } from "@/pages/adminDashboard/components/NotifIcon";
import { StatCard } from "@/shared/ui/admin/components/StatCard";

import { tx } from "@/shared/config/translations/adminDashboard";
import { useLangStore } from "@/shared/stores/langStore";
import { useUserStore } from "@/shared/stores/user-store";
import { primary, danger, warning, success, bg } from "@/shared/styles/colors";
import { getDashboard } from "@/features/browseEmAll/api";
import { listTeamMembers, type TeamMember } from "@/features/auth/api";
import type { DashboardData, DashboardItem, DashboardKind } from "@/entities/browseEmAll";

const REFRESH_MS = 30_000;
const AVATAR_COLORS = [primary, "#7048E8", success, warning, "#E64980"];
const ENV_ROUTES = "/admin/test-environments";

// Where each kind of test opens in Test Environments.
const DETAIL_ROUTE: Record<DashboardKind, string> = {
  live: `${ENV_ROUTES}/live`,
  compare: `${ENV_ROUTES}/compare`,
  visual: `${ENV_ROUTES}/visual`,
  analytics: `${ENV_ROUTES}/analytics`,
  recorder: `${ENV_ROUTES}/runs`,
};

const fill = (template: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, String(value)), template);

const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

function formatDuration(ms: number | null): string {
  if (ms == null) return "—";
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}m ${String(seconds).padStart(2, "0")}s` : `${seconds}s`;
}

function useRelativeTime(locale: string) {
  return useMemo(() => {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
    return (iso: string) => {
      const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
      const abs = Math.abs(seconds);
      if (abs < 60) return rtf.format(seconds, "second");
      if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute");
      if (abs < 86400) return rtf.format(Math.round(seconds / 3600), "hour");
      return rtf.format(Math.round(seconds / 86400), "day");
    };
  }, [locale]);
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("") || "?";

export function AdminDashboard() {
  const { lang } = useLangStore();
  const { currentUser, token } = useUserStore();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const failuresRef = useRef<HTMLDivElement>(null);

  const t = tx[lang];
  const live = t.live;
  const locale = lang === "tr" ? "tr-TR" : lang === "de" ? "de-DE" : "en-US";
  const timeAgo = useRelativeTime(locale);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getDashboard());
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  // Names for "Most Active Users". Not critical: the rest of the page works without them.
  useEffect(() => {
    if (!token) return;
    listTeamMembers(token).then(setMembers).catch(() => setMembers([]));
  }, [token]);

  const membersById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const browserLabels = useMemo(
    () => new Map((data?.environments.browsers ?? []).map((b) => [b.name, b.label])),
    [data],
  );
  const browserList = (item: DashboardItem) =>
    item.browsers.map((b) => browserLabels.get(b as never) ?? b).join(", ") || "—";

  const o = data?.overview;
  const finished = (o?.passed ?? 0) + (o?.failed ?? 0);
  const weeklyChange =
    o && o.lastWeek > 0 ? Math.round(((o.thisWeek - o.lastWeek) / o.lastWeek) * 100) : undefined;

  const overviewCards = [
    {
      label: t.overview.total,
      value: o ? o.total.toLocaleString(locale) : "—",
      delta: weeklyChange,
      deltaLabel: o ? fill(live.thisWeek, { n: o.thisWeek.toLocaleString(locale) }) : undefined,
      icon: Activity,
      color: primary,
      bg: "#EEF2FF",
    },
    {
      label: t.overview.passed,
      value: o ? o.passed.toLocaleString(locale) : "—",
      deltaLabel: o ? (finished ? fill(live.passRate, { pct: percent(o.passed, finished) }) : live.noData) : undefined,
      icon: CheckCircle2,
      color: success,
      bg: "#EBFBEE",
    },
    {
      label: t.overview.failed,
      value: o ? o.failed.toLocaleString(locale) : "—",
      deltaLabel: o ? (finished ? fill(live.failRate, { pct: percent(o.failed, finished) }) : live.noData) : undefined,
      icon: XCircle,
      color: danger,
      bg: "#FFF5F5",
    },
    {
      label: t.overview.running,
      value: o ? o.running.toLocaleString(locale) : "—",
      deltaLabel: o ? fill(live.queued, { n: o.queued }) : undefined,
      icon: Zap,
      color: warning,
      bg: "#FFF9DB",
    },
  ];

  const quickActions = [
    { key: "createTest", label: t.quickActions.createTest, to: `${ENV_ROUTES}?tab=recorder`, icon: Plus, color: primary, bg: "#EEF2FF" },
    { key: "liveTest", label: live.liveTest, to: `${ENV_ROUTES}?tab=live`, icon: Monitor, color: "#1C7ED6", bg: "#E7F5FF" },
    { key: "visualTest", label: t.quickActions.visualTest, to: `${ENV_ROUTES}?tab=visual`, icon: Eye, color: "#7048E8", bg: "#F3F0FF" },
    { key: "pageAnalysis", label: t.quickActions.pageAnalysis, to: `${ENV_ROUTES}?tab=analytics`, icon: Code, color: success, bg: "#EBFBEE" },
    { key: "newUser", label: t.quickActions.newUser, to: "/admin/users", icon: Users, color: "#E64980", bg: "#FFF0F6" },
  ];

  const trend = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
    return (data?.trend ?? []).map((d) => ({
      day: fmt.format(new Date(`${d.date}T00:00:00`)),
      [t.chart.passed]: d.passed,
      [t.chart.failed]: d.failed,
    }));
  }, [data, locale, t.chart.passed, t.chart.failed]);

  const envs = data?.environments;
  const allHealthy =
    !!envs && envs.browsers.every((b) => b.available) && envs.grids.every((g) => g.reachable);

  const panel = "rounded-2xl border border-gray-100 bg-white";
  const font = { fontFamily: "Inter, sans-serif" };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: bg, ...font }}>
      <AdminSidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          lang={lang}
          notifCount={data?.failures.length ?? 0}
          onNotifClick={() => failuresRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        />

        <main className="flex-1 p-6 overflow-auto">
          {/* Page header */}
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-gray-900 mb-0.5" style={{ fontSize: "1.375rem", ...font }}>
                {t.pageTitle}
              </h1>
              <p className="text-sm text-gray-500" style={font}>
                {fill(live.welcome, { name: currentUser?.name?.split(" ")[0] || "Admin" })}
              </p>
            </div>
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-60 cursor-pointer"
              style={font}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              {t.refresh}
            </button>
          </div>

          {failed && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700"
            >
              {live.loadFailed}
              <button type="button" onClick={load} className="font-medium underline cursor-pointer">
                {live.retry}
              </button>
            </div>
          )}

          {/* Overview Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {overviewCards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>

          {/* Quick Actions */}
          <div className={`mb-6 p-5 ${panel}`}>
            <h2 className="text-sm text-gray-700 mb-3" style={font}>
              {t.quickActions.title}
            </h2>
            <div className="flex flex-wrap gap-3">
              {quickActions.map(({ key, label, to, icon: Icon, color, bg: tint }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigate(to)}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all text-sm text-gray-700 cursor-pointer bg-white"
                  style={font}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = tint; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#ffffff"; }}
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: tint }}>
                    <Icon style={{ width: "15px", height: "15px", color }} />
                  </div>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* LEFT COLUMN (2/3) */}
            <div className="xl:col-span-2 space-y-6">
              {/* Trend Chart */}
              <div className={`p-5 ${panel}`}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-sm text-gray-700" style={font}>
                    {t.chart.title}
                  </h2>
                  <div className="flex gap-4 text-xs text-gray-500" style={font}>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-1 rounded-full inline-block" style={{ backgroundColor: success }} />
                      {t.chart.passed}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-1 rounded-full inline-block" style={{ backgroundColor: danger }} />
                      {t.chart.failed}
                    </span>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={trend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradPassed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={success} stopOpacity={0.15} />
                        <stop offset="95%" stopColor={success} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradFailed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={danger} stopOpacity={0.15} />
                        <stop offset="95%" stopColor={danger} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9CA3AF", ...font }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9CA3AF", ...font }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: "12px", border: "1px solid #E5E7EB", boxShadow: "0 4px 24px rgba(0,0,0,0.08)", ...font, fontSize: "12px" }}
                      itemStyle={font}
                    />
                    <Area type="monotone" dataKey={t.chart.passed} stroke={success} strokeWidth={2} fill="url(#gradPassed)" dot={false} activeDot={{ r: 4, fill: success }} />
                    <Area type="monotone" dataKey={t.chart.failed} stroke={danger} strokeWidth={2} fill="url(#gradFailed)" dot={false} activeDot={{ r: 4, fill: danger }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Recent Tests Table */}
              <div className={`overflow-hidden ${panel}`}>
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                  <h2 className="text-sm text-gray-700" style={font}>
                    {t.recentTests.title}
                  </h2>
                  <Link
                    to={ENV_ROUTES}
                    className="px-3 py-1.5 rounded-lg text-xs text-white"
                    style={{ backgroundColor: primary, ...font }}
                  >
                    {t.recentTests.viewAll}
                  </Link>
                </div>

                {data && data.recent.length === 0 ? (
                  <p className="px-5 py-10 text-center text-sm text-gray-400" style={font}>{live.noTests}</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr style={{ backgroundColor: bg }}>
                          {(["name", "type", "status", "duration", "env", "time", "actions"] as const).map((col) => (
                            <th key={col} className="px-4 py-3 text-left text-xs text-gray-400 whitespace-nowrap" style={font}>
                              {t.recentTests.cols[col]}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {!data && (
                          <tr>
                            <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-400" style={font}>
                              {live.loading}
                            </td>
                          </tr>
                        )}
                        {data?.recent.map((test) => (
                          <tr key={`${test.kind}-${test.id}`} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3 max-w-xs">
                              <p className="text-sm text-gray-800 truncate" style={font} title={test.name}>{test.name}</p>
                              {test.url && test.url !== test.name && (
                                <p className="text-xs text-gray-400 truncate" style={font}>{test.url}</p>
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <TypeBadge kind={test.kind} label={live.kinds[test.kind]} />
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <StatusBadge status={test.status} lang={lang} />
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-xs text-gray-500 whitespace-nowrap" style={font}>
                                {test.status === "running" ? "…" : formatDuration(test.durationMs)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-xs text-gray-500 whitespace-nowrap" style={font}>{browserList(test)}</span>
                            </td>
                            <td className="px-4 py-3">
                              <time dateTime={test.createdAt} className="text-xs text-gray-400 whitespace-nowrap" style={font}>
                                {timeAgo(test.createdAt)}
                              </time>
                            </td>
                            <td className="px-4 py-3">
                              <Link
                                to={`${DETAIL_ROUTE[test.kind]}/${test.id}`}
                                aria-label={live.open}
                                title={live.open}
                                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-400"
                              >
                                <MoreHorizontal style={{ width: "14px", height: "14px" }} />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN (1/3) */}
            <div className="space-y-6">
              {/* Recent failures */}
              <div ref={failuresRef} className={`overflow-hidden scroll-mt-6 ${panel}`}>
                <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                  <h2 className="text-sm text-gray-700" style={font}>{live.failuresTitle}</h2>
                  {!!data?.failures.length && (
                    <span className="text-white px-1.5 py-0.5 rounded-full" style={{ backgroundColor: danger, ...font, fontSize: "11px" }}>
                      {data.failures.length}
                    </span>
                  )}
                </div>
                <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
                  {data && data.failures.length === 0 ? (
                    <div className="px-5 py-8 text-center">
                      <CheckCircle2 style={{ width: "32px", height: "32px", color: "#D1D5DB", margin: "0 auto 8px" }} />
                      <p className="text-sm text-gray-400" style={font}>{live.noFailures}</p>
                    </div>
                  ) : (
                    data?.failures.map((item) => (
                      <Link
                        key={`${item.kind}-${item.id}`}
                        to={`${DETAIL_ROUTE[item.kind]}/${item.id}`}
                        className="flex gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                      >
                        <NotifIcon type="error" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-800 leading-snug truncate" style={font} title={item.name}>
                            {live.kinds[item.kind]} · {item.name}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5 leading-snug line-clamp-2 break-words" style={font}>
                            {item.error?.split("\n")[0] || live.noErrorMessage}
                          </p>
                          <p className="text-xs mt-1 text-gray-400" style={font}>
                            {browserList(item)} · {timeAgo(item.createdAt)}
                          </p>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>

              {/* Environment Status */}
              <div className={`overflow-hidden ${panel}`}>
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                  <h2 className="text-sm text-gray-700" style={font}>{t.environments.title}</h2>
                  <Link
                    to={`${ENV_ROUTES}?tab=selenium`}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                    style={font}
                  >
                    {t.environments.viewAll}
                  </Link>
                </div>
                <div className="p-4 space-y-2.5">
                  {envs?.browsers.map((b) => {
                    const status = !b.available ? "offline" : b.active > 0 ? "busy" : "idle";
                    const statusLabel = !b.available
                      ? live.unavailable
                      : b.active > 0
                        ? fill(live.active, { n: b.active })
                        : t.environments.idle;
                    return (
                      <div key={b.name} className="p-3 rounded-xl border border-gray-100">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {b.available ? (
                              <Server style={{ width: "14px", height: "14px", color: b.active ? success : "#ADB5BD" }} />
                            ) : (
                              <WifiOff style={{ width: "14px", height: "14px", color: danger }} />
                            )}
                            <span className="text-xs text-gray-700 truncate" style={font}>
                              {b.label}{b.version ? ` ${b.version.split(".")[0]}` : ""}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <EnvStatusDot status={status} />
                            <span className="text-xs text-gray-500" style={font}>{statusLabel}</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-400 mt-1" style={font}>{live.local}</p>
                      </div>
                    );
                  })}

                  {envs?.grids.map((g) => {
                    const pct = g.reachable && g.totalSlots > 0 ? (g.sessionCount / g.totalSlots) * 100 : 0;
                    const status = !g.reachable ? "offline" : g.sessionCount > 0 ? "busy" : "idle";
                    return (
                      <div key={g.id} className="p-3 rounded-xl border border-gray-100">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {g.reachable ? (
                              <Network style={{ width: "14px", height: "14px", color: g.sessionCount ? success : "#ADB5BD" }} />
                            ) : (
                              <WifiOff style={{ width: "14px", height: "14px", color: danger }} />
                            )}
                            <span className="text-xs text-gray-700 truncate" style={font}>{g.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <EnvStatusDot status={status} />
                            <span className="text-xs text-gray-500" style={font}>
                              {!g.reachable
                                ? live.unreachable
                                : g.sessionCount > 0
                                  ? t.environments.busy
                                  : t.environments.idle}
                            </span>
                          </div>
                        </div>
                        {g.reachable && (
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full" style={{ backgroundColor: "#F3F4F6" }}>
                              <div
                                className="h-1.5 rounded-full transition-all"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: pct >= 80 ? danger : pct >= 50 ? warning : success,
                                }}
                              />
                            </div>
                            <span className="text-xs text-gray-400 whitespace-nowrap" style={font}>
                              {g.sessionCount}/{g.totalSlots}
                            </span>
                          </div>
                        )}
                        <p className="text-xs text-gray-400 mt-1" style={font}>
                          {live.grid}
                          {g.reachable ? ` · ${fill(live.nodes, { n: g.nodeCount })}` : ""}
                          {g.queueSize > 0 ? ` · ${fill(live.queued, { n: g.queueSize })}` : ""}
                        </p>
                      </div>
                    );
                  })}

                  {!envs && <p className="py-4 text-center text-sm text-gray-400" style={font}>{live.loading}</p>}
                </div>
              </div>

              {/* Top Active Users */}
              <div className={`p-5 ${panel}`}>
                <div className="flex items-baseline justify-between mb-4">
                  <h2 className="text-sm text-gray-700" style={font}>{t.topUsers.title}</h2>
                  <span className="text-xs text-gray-400" style={font}>{live.topUsersWindow}</span>
                </div>
                {data && data.topUsers.length === 0 ? (
                  <p className="text-sm text-gray-400" style={font}>{live.noActivity}</p>
                ) : (
                  <div className="space-y-3">
                    {data?.topUsers.map((u, i) => {
                      const member = membersById.get(u.userId);
                      const name = member?.name ?? live.unknownUser;
                      return (
                        <div key={u.userId} className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length], fontSize: "11px", ...font }}
                          >
                            {initials(name)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-800 truncate" style={font}>{name}</p>
                            <p className="text-xs text-gray-400 truncate" style={font}>
                              {fill(live.passRate, { pct: percent(u.passed, u.tests) })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-700" style={font}>{u.tests}</p>
                            <p className="text-xs text-gray-400" style={font}>{live.tests}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="px-6 py-3 border-t flex items-center justify-between bg-white" style={{ borderColor: "#E5E7EB" }}>
          <p className="text-xs text-gray-400" style={font}>© 2026 M10 Platform · Technology Development Group</p>
          {envs && (
            <div className="flex items-center gap-1.5 text-xs text-gray-400" style={font}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: allHealthy ? success : warning }} />
              {allHealthy
                ? lang === "tr" ? "Tüm sistemler çalışıyor" : lang === "de" ? "Alle Systeme laufen" : "All systems operational"
                : lang === "tr" ? "Bazı ortamlar kullanılamıyor" : lang === "de" ? "Einige Umgebungen nicht verfügbar" : "Some environments unavailable"}
            </div>
          )}
        </footer>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
