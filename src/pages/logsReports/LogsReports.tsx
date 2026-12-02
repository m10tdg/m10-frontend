import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Timer,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AdminSidebar } from "@/shared/ui/admin/components/AdminSidebar";
import { TopBar } from "@/shared/ui/admin/components/TopBar";
import { StatCard } from "@/shared/ui/admin/components/StatCard";
import { LogLevelBadge } from "@/pages/logsReports/components/LogLevelBadge";
import { useLangStore } from "@/shared/stores/langStore";
import { useUserStore } from "@/shared/stores/user-store";
import { primary, danger, warning, success, bg } from "@/shared/styles/colors";
import { logsReportsTranslations, type LogsReportsCopy } from "@/shared/config/translations/logsReports";
import { exportLogs, getLogSummary, listAnalyticsReports, listLogs } from "@/features/browseEmAll/api";
import { DETAIL_ROUTE, fill, formatDuration } from "@/features/browseEmAll/format";
import { listTeamMembers } from "@/features/auth/api";
import { listTestReports, type TestReport } from "@/features/reports/api";
import type {
  AnalyticsReport,
  DashboardKind,
  LogEntry,
  LogFilters,
  LogLevel,
  LogPage,
  LogRange,
  LogSummary,
} from "@/entities/browseEmAll";

const PAGE_SIZE = 25;
const REPORT_PAGE_SIZE = 10;
const REFRESH_MS = 30_000;
const SEARCH_DEBOUNCE_MS = 300;
const UTF8_BOM = String.fromCharCode(0xfeff);
const RANGES: LogRange[] = ["24h", "7d", "30d", "90d"];
const LEVELS: LogLevel[] = ["error", "warning", "info", "success"];
const SOURCES: DashboardKind[] = ["live", "compare", "visual", "analytics", "recorder"];
const LEVEL_CHART_COLORS: Record<LogLevel, string> = { error: danger, warning, info: primary, success };
const FONT = { fontFamily: "Inter, sans-serif" };
const CARD = "rounded-2xl border border-gray-100 bg-white";
const SELECT =
  "px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 bg-white focus:outline-none focus:border-blue-500 transition-colors cursor-pointer";

type Tab = "logs" | "analytics" | "reports";
type ExportFormat = "csv" | "json";

const statusLabel = (t: LogsReportsCopy, status: string) => t.statuses[status] ?? status;
const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

function csvCell(value: unknown): string {
  const text = value == null ? "" : String(value);
  // Quote everything; neutralise spreadsheet formulas in user-controlled text.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function LogsReports() {
  const { lang } = useLangStore();
  const { token } = useUserStore();
  const t = logsReportsTranslations[lang];
  const locale = lang === "tr" ? "tr-TR" : lang === "de" ? "de-DE" : "en-US";

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tab, setTab] = useState<Tab>("logs");

  // Filters. The search box is debounced into `query`.
  const [range, setRange] = useState<LogRange>("24h");
  const [level, setLevel] = useState<LogLevel | "">("");
  const [source, setSource] = useState<DashboardKind | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [logs, setLogs] = useState<LogPage | null>(null);
  const [summary, setSummary] = useState<LogSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [members, setMembers] = useState<Map<string, string>>(new Map());

  const [selected, setSelected] = useState<LogEntry | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  const filters = useMemo<LogFilters>(
    () => ({ range, level: level || undefined, source: source || undefined, q: query || undefined }),
    [range, level, source, query],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Only the newest request may update the page, so a slow response never overwrites a newer one.
  const requestId = useRef(0);
  const load = useCallback(
    async (showSpinner: boolean) => {
      const id = ++requestId.current;
      if (showSpinner) setLoading(true);
      try {
        const [logPage, logSummary] = await Promise.all([listLogs(filters, page, PAGE_SIZE), getLogSummary(filters.range)]);
        if (id !== requestId.current) return;
        setLogs(logPage);
        setSummary(logSummary);
        setLoadFailed(false);
        setUpdatedAt(new Date());
      } catch {
        if (id === requestId.current) setLoadFailed(true);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [filters, page],
  );

  useEffect(() => {
    load(true);
  }, [load]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load(false);
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [autoRefresh, load]);

  // User names for the log. Not critical: entries fall back to "Unknown user".
  useEffect(() => {
    if (!token) return;
    listTeamMembers(token)
      .then((items) => setMembers(new Map(items.map((m) => [m.id, m.name]))))
      .catch(() => setMembers(new Map()));
  }, [token]);

  const pages = logs ? Math.max(1, Math.ceil(logs.total / PAGE_SIZE)) : 1;
  useEffect(() => {
    // Entries can disappear from the window (e.g. 24h rolls over): stay on a page that exists.
    if (logs && page > pages) setPage(pages);
  }, [logs, page, pages]);

  const userName = (id: string) => members.get(id) ?? t.log.unknownUser;
  const dateTime = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "medium" }),
    [locale],
  );
  const timeOnly = useMemo(() => new Intl.DateTimeFormat(locale, { timeStyle: "medium" }), [locale]);
  const dateOnly = useMemo(() => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }), [locale]);
  const hourOnly = useMemo(() => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }), [locale]);

  const changeFilter = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  const s = summary;
  const delta =
    s && s.previousTotal > 0 ? Math.round(((s.total - s.previousTotal) / s.previousTotal) * 1000) / 10 : undefined;
  const statCards = [
    {
      label: t.stats.total,
      value: (s?.total ?? 0).toLocaleString(locale),
      delta,
      deltaLabel: delta !== undefined ? t.stats.vsPrevious : fill(t.stats.today, { n: s?.today ?? 0 }),
      icon: FileText,
      color: primary,
      bg: "#EEF2FF",
    },
    {
      label: t.stats.errors,
      value: (s?.byLevel.error ?? 0).toLocaleString(locale),
      deltaLabel: fill(t.stats.errorRate, { n: percent(s?.byLevel.error ?? 0, s?.total ?? 0) }),
      icon: AlertCircle,
      color: danger,
      bg: "#FFF5F5",
    },
    {
      label: t.stats.warnings,
      value: (s?.byLevel.warning ?? 0).toLocaleString(locale),
      deltaLabel: fill(t.stats.warningRate, { n: percent(s?.byLevel.warning ?? 0, s?.total ?? 0) }),
      icon: AlertTriangle,
      color: warning,
      bg: "#FFF9DB",
    },
    {
      label: t.stats.avgDuration,
      value: formatDuration(s?.avgDurationMs ?? null),
      deltaLabel: t.stats.finishedRuns,
      icon: Timer,
      color: success,
      bg: "#EBFBEE",
    },
  ];

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: bg, ...FONT }}>
      <AdminSidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar lang={lang} notifCount={0} onNotifClick={() => undefined} />

        <main className="flex-1 p-6 overflow-auto">
          {/* Header */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-gray-900 mb-0.5" style={{ fontSize: "1.375rem" }}>
                {t.title}
              </h1>
              <p className="text-sm text-gray-500">{t.subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t.ranges[range]}
                value={range}
                onChange={(e) => changeFilter(setRange)(e.target.value as LogRange)}
                className={SELECT}
              >
                {RANGES.map((r) => (
                  <option key={r} value={r}>
                    {t.ranges[r]}
                  </option>
                ))}
              </select>
              <button
                onClick={() => load(true)}
                disabled={loading}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={loading ? "animate-spin" : ""} style={{ width: 14, height: 14 }} />
                {t.actions.refresh}
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {statCards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>

          {/* Tabs */}
          <div className="mb-6 flex items-center gap-2 border-b border-gray-200">
            {(["logs", "analytics", "reports"] as const).map((key) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-4 py-2.5 text-sm transition-colors relative cursor-pointer ${
                  tab === key ? "text-gray-900" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {t.tabs[key]}
                {tab === key && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: primary }} />}
              </button>
            ))}
          </div>

          {loadFailed && tab !== "reports" && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
              <p className="text-sm text-red-600">{t.log.loadError}</p>
              <button onClick={() => load(true)} className="text-sm text-red-700 underline cursor-pointer">
                {t.actions.retry}
              </button>
            </div>
          )}

          {/* Activity log */}
          {tab === "logs" && (
            <div className="space-y-6">
              <div className={`${CARD} p-5`}>
                <div className="flex flex-col lg:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" style={{ width: 16, height: 16 }} />
                    <input
                      type="search"
                      placeholder={t.filters.search}
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label={t.filters.allLevels}
                      value={level}
                      onChange={(e) => changeFilter(setLevel)(e.target.value as LogLevel | "")}
                      className={SELECT}
                    >
                      <option value="">{t.filters.allLevels}</option>
                      {LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {t.levels[l]}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={t.filters.allSources}
                      value={source}
                      onChange={(e) => changeFilter(setSource)(e.target.value as DashboardKind | "")}
                      className={SELECT}
                    >
                      <option value="">{t.filters.allSources}</option>
                      {SOURCES.map((k) => (
                        <option key={k} value={k}>
                          {t.sources[k]}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setAutoRefresh((on) => !on)}
                      aria-pressed={autoRefresh}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors cursor-pointer ${
                        autoRefresh ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <RefreshCw style={{ width: 14, height: 14 }} />
                      {t.actions.autoRefresh}
                    </button>
                    <button
                      onClick={() => setExportOpen(true)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: primary }}
                    >
                      <Download style={{ width: 14, height: 14 }} />
                      {t.actions.export}
                    </button>
                  </div>
                </div>
              </div>

              <div className={`${CARD} overflow-hidden`}>
                <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                  <h2 className="text-sm text-gray-700">{t.log.stream}</h2>
                  <span className="px-2 py-0.5 rounded-full text-xs text-white" style={{ backgroundColor: primary }}>
                    {fill(t.log.entries, { n: (logs?.total ?? 0).toLocaleString(locale) })}
                  </span>
                  {loading && <Loader2 className="animate-spin text-gray-400" style={{ width: 14, height: 14 }} />}
                </div>

                <div>
                  {logs?.items.map((entry) => (
                    <div key={`${entry.source}-${entry.id}`} className="px-5 py-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="w-24 shrink-0">
                          <p className="text-xs text-gray-500">{timeOnly.format(new Date(entry.createdAt))}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{dateOnly.format(new Date(entry.createdAt))}</p>
                        </div>
                        <div className="shrink-0 w-28">
                          <LogLevelBadge level={entry.level} label={t.levels[entry.level]} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 truncate" title={entry.name}>
                            <span className="text-gray-500">{t.sources[entry.source]}</span>
                            <span className="text-gray-300"> · </span>
                            {statusLabel(t, entry.status)}
                            <span className="text-gray-300"> · </span>
                            {entry.name}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                            <span>
                              <span className="text-gray-400">{t.log.user}:</span> {userName(entry.userId)}
                            </span>
                            {entry.browsers.length > 0 && (
                              <span>
                                <span className="text-gray-400">{t.log.browsers}:</span> {entry.browsers.join(", ")}
                              </span>
                            )}
                            <span>
                              <span className="text-gray-400">{t.log.duration}:</span> {formatDuration(entry.durationMs)}
                            </span>
                          </div>
                          {entry.error && (
                            <p className="mt-1.5 text-xs text-red-500 truncate" title={entry.error}>
                              {entry.error}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => setSelected(entry)}
                            title={t.actions.details}
                            aria-label={t.actions.details}
                            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-400 cursor-pointer"
                          >
                            <Eye style={{ width: 15, height: 15 }} />
                          </button>
                          <Link
                            to={`${DETAIL_ROUTE[entry.source]}/${entry.id}`}
                            title={t.actions.open}
                            aria-label={t.actions.open}
                            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-400"
                          >
                            <ExternalLink style={{ width: 15, height: 15 }} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}

                  {logs && logs.items.length === 0 && (
                    <div className="text-center py-12">
                      <FileText style={{ width: 48, height: 48, color: "#D1D5DB", margin: "0 auto 12px" }} />
                      <p className="text-sm text-gray-400">{t.log.empty}</p>
                    </div>
                  )}
                  {!logs && loading && (
                    <div className="flex justify-center py-12">
                      <Loader2 className="animate-spin text-gray-300" style={{ width: 28, height: 28 }} />
                    </div>
                  )}
                </div>

                {logs && logs.total > PAGE_SIZE && (
                  <Pager
                    t={t}
                    page={page}
                    pages={pages}
                    from={(page - 1) * PAGE_SIZE + 1}
                    to={Math.min(page * PAGE_SIZE, logs.total)}
                    total={logs.total}
                    onPage={setPage}
                  />
                )}
              </div>
            </div>
          )}

          {/* Analytics */}
          {tab === "analytics" && summary && (
            <AnalyticsTab t={t} summary={summary} dateOnly={dateOnly} hourOnly={hourOnly} locale={locale} />
          )}

          {/* Reports */}
          {tab === "reports" && <ReportsTab t={t} dateTime={dateTime} />}
        </main>

        <footer className="px-6 py-3 border-t border-gray-200 bg-white flex items-center justify-between">
          <p className="text-xs text-gray-400">© 2026 M10 Platform · Technology Development Group</p>
          {updatedAt && (
            <p className="text-xs text-gray-400">{fill(t.updated, { time: timeOnly.format(updatedAt) })}</p>
          )}
        </footer>
      </div>

      {selected && (
        <DetailsModal t={t} entry={selected} userName={userName(selected.userId)} dateTime={dateTime} onClose={() => setSelected(null)} />
      )}
      {exportOpen && (
        <ExportModal
          t={t}
          filters={filters}
          total={logs?.total ?? 0}
          userName={userName}
          onClose={() => setExportOpen(false)}
        />
      )}
    </div>
  );
}

function Pager({
  t,
  page,
  pages,
  from,
  to,
  total,
  onPage,
}: {
  t: LogsReportsCopy;
  page: number;
  pages?: number;
  from: number;
  to: number;
  total?: number;
  onPage: (page: number) => void;
}) {
  const hasNext = pages === undefined ? false : page < pages;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-gray-100">
      <p className="text-xs text-gray-500">
        {total !== undefined ? fill(t.pagination.showing, { from, to, total }) : `${from}–${to}`}
      </p>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft style={{ width: 14, height: 14 }} />
          {t.pagination.previous}
        </button>
        {pages !== undefined && (
          <span className="text-xs text-gray-500">{fill(t.pagination.pageOf, { page, pages })}</span>
        )}
        <button
          onClick={() => onPage(page + 1)}
          disabled={!hasNext}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {t.pagination.next}
          <ChevronRight style={{ width: 14, height: 14 }} />
        </button>
      </div>
    </div>
  );
}

const TOOLTIP_STYLE = {
  borderRadius: "12px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
  fontFamily: "Inter, sans-serif",
  fontSize: "12px",
};
const AXIS_TICK = { fontSize: 11, fill: "#9CA3AF", fontFamily: "Inter, sans-serif" };

function AnalyticsTab({
  t,
  summary,
  dateOnly,
  hourOnly,
  locale,
}: {
  t: LogsReportsCopy;
  summary: LogSummary;
  dateOnly: Intl.DateTimeFormat;
  hourOnly: Intl.DateTimeFormat;
  locale: string;
}) {
  const timeline = summary.timeline.map((b) => ({
    ...b,
    label: (summary.unit === "hour" ? hourOnly : dateOnly).format(new Date(b.bucket)),
  }));
  const byLevel = LEVELS.map((l) => ({ key: l, name: t.levels[l], value: summary.byLevel[l] })).filter((d) => d.value > 0);
  const bySource = summary.bySource.map((s) => ({
    name: t.sources[s.source] ?? s.source,
    total: s.total,
    errors: s.errors,
  }));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className={`xl:col-span-2 ${CARD} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-sm text-gray-700">{t.analytics.timeline}</h2>
          <div className="flex flex-wrap gap-3">
            {LEVELS.map((l) => (
              <span key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: LEVEL_CHART_COLORS[l] }} />
                {t.levels[l]}
              </span>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={timeline} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} minTickGap={16} />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            {LEVELS.map((l) => (
              <Area
                key={l}
                type="monotone"
                dataKey={l}
                name={t.levels[l]}
                stackId="levels"
                stroke={LEVEL_CHART_COLORS[l]}
                fill={LEVEL_CHART_COLORS[l]}
                fillOpacity={0.15}
                strokeWidth={2}
                dot={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className={`${CARD} p-5`}>
        <h2 className="text-sm text-gray-700 mb-5">{t.analytics.byLevel}</h2>
        {byLevel.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-400">{t.analytics.noData}</p>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={byLevel} cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={3} dataKey="value">
                  {byLevel.map((d) => (
                    <Cell key={d.key} fill={LEVEL_CHART_COLORS[d.key]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {LEVELS.map((l) => (
                <div key={l} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-gray-700">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: LEVEL_CHART_COLORS[l] }} />
                    {t.levels[l]}
                  </span>
                  <span className="text-gray-900">{summary.byLevel[l].toLocaleString(locale)}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className={`${CARD} p-5`}>
        <h2 className="text-sm text-gray-700 mb-5">{t.analytics.bySource}</h2>
        {bySource.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-400">{t.analytics.noData}</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bySource} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="name" tick={AXIS_TICK} axisLine={false} tickLine={false} interval={0} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="total" name={t.analytics.total} fill={primary} radius={[6, 6, 0, 0]} />
              <Bar dataKey="errors" name={t.analytics.errors} fill={danger} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

function ReportsTab({ t, dateTime }: { t: LogsReportsCopy; dateTime: Intl.DateTimeFormat }) {
  const [page, setPage] = useState(1);
  const [reports, setReports] = useState<{ items: TestReport[]; hasMore: boolean } | null>(null);
  const [reportsFailed, setReportsFailed] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsReport[] | null>(null);
  const [analyticsFailed, setAnalyticsFailed] = useState(false);

  const loadReports = useCallback(() => {
    let current = true;
    listTestReports(page, REPORT_PAGE_SIZE)
      .then((result) => {
        if (!current) return;
        setReports(result);
        setReportsFailed(false);
      })
      .catch(() => current && setReportsFailed(true));
    return () => {
      current = false;
    };
  }, [page]);
  useEffect(loadReports, [loadReports]);

  useEffect(() => {
    listAnalyticsReports()
      .then(setAnalytics)
      .catch(() => setAnalyticsFailed(true));
  }, []);

  const severityColor = (severity: string | null) =>
    severity === "critical" || severity === "high" ? danger : severity === "medium" || severity === "warning" ? warning : success;

  return (
    <div className="space-y-6">
      <div className={`${CARD} overflow-hidden`}>
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm text-gray-700">{t.reports.title}</h2>
          <p className="text-xs text-gray-400 mt-0.5">{t.reports.subtitle}</p>
        </div>
        {reportsFailed && (
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <p className="text-sm text-red-600">{t.reports.loadError}</p>
            <button
              onClick={() => {
                setReportsFailed(false);
                loadReports();
              }}
              className="text-sm text-red-700 underline cursor-pointer"
            >
              {t.actions.retry}
            </button>
          </div>
        )}
        {!reports && !reportsFailed && (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-gray-300" style={{ width: 24, height: 24 }} />
          </div>
        )}
        {reports && reports.items.length === 0 && <p className="px-5 py-10 text-center text-sm text-gray-400">{t.reports.empty}</p>}
        <div className="divide-y divide-gray-50">
          {reports?.items.map((r) => (
            <div key={r.id} className="p-5 hover:bg-gray-50 transition-colors flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h3 className="text-sm text-gray-900">{r.project_name}</h3>
                  {r.severity && (
                    <span
                      className="px-2 py-0.5 rounded text-xs capitalize"
                      style={{ backgroundColor: `${severityColor(r.severity)}1A`, color: severityColor(r.severity) }}
                    >
                      {t.reports.severity}: {r.severity}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-500 uppercase">{r.format}</span>
                </div>
                <p className="text-xs text-gray-500 truncate" title={r.run_url}>
                  <span className="text-gray-400">{t.reports.run}:</span> {r.run_url}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                  <span>{dateTime.format(new Date(r.created_at))}</span>
                  <span style={{ color: (r.critical_count ?? 0) > 0 ? danger : undefined }}>
                    {fill(t.reports.critical, { n: r.critical_count ?? 0 })}
                  </span>
                  <span style={{ color: (r.warning_count ?? 0) > 0 ? warning : undefined }}>
                    {fill(t.reports.warnings, { n: r.warning_count ?? 0 })}
                  </span>
                </div>
              </div>
              <a
                href={r.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-white hover:opacity-90 shrink-0"
                style={{ backgroundColor: primary }}
              >
                <Download style={{ width: 12, height: 12 }} />
                {t.reports.download}
              </a>
            </div>
          ))}
        </div>
        {reports && (page > 1 || reports.hasMore) && (
          <Pager
            t={t}
            page={page}
            pages={reports.hasMore ? page + 1 : page}
            from={(page - 1) * REPORT_PAGE_SIZE + 1}
            to={(page - 1) * REPORT_PAGE_SIZE + reports.items.length}
            onPage={(p) => {
              setReports(null);
              setPage(p);
            }}
          />
        )}
      </div>

      <div className={`${CARD} overflow-hidden`}>
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm text-gray-700">{t.reports.analyticsTitle}</h2>
          <p className="text-xs text-gray-400 mt-0.5">{t.reports.analyticsSubtitle}</p>
        </div>
        {analyticsFailed && <p className="px-5 py-4 text-sm text-red-600">{t.reports.loadError}</p>}
        {analytics && analytics.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-gray-400">{t.reports.analyticsEmpty}</p>
        )}
        <div className="divide-y divide-gray-50">
          {analytics?.map((r) => (
            <div key={r.id} className="p-5 hover:bg-gray-50 transition-colors flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-900 truncate" title={r.url}>
                  {r.url}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                  <span>{dateTime.format(new Date(r.createdAt))}</span>
                  <span>{statusLabel(t, r.status)}</span>
                  {r.summary && <span>{fill(t.reports.pages, { n: r.summary.pages })}</span>}
                  {r.summary && (
                    <span>
                      {t.reports.score}: {r.summary.score}
                    </span>
                  )}
                  <span>{r.browsers.join(", ")}</span>
                </div>
              </div>
              <Link
                to={`${DETAIL_ROUTE.analytics}/${r.id}`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-white shrink-0"
              >
                <ExternalLink style={{ width: 12, height: 12 }} />
                {t.actions.open}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Modal({ title, onClose, children, footer }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="rounded-2xl border border-gray-100 bg-white w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-400 cursor-pointer"
          >
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100">{footer}</div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <div className="text-sm text-gray-900 break-words">{children}</div>
    </div>
  );
}

function DetailsModal({
  t,
  entry,
  userName,
  dateTime,
  onClose,
}: {
  t: LogsReportsCopy;
  entry: LogEntry;
  userName: string;
  dateTime: Intl.DateTimeFormat;
  onClose: () => void;
}) {
  const extra = Object.fromEntries(Object.entries(entry.details).filter(([, v]) => v !== null && v !== undefined));
  return (
    <Modal
      title={t.details.title}
      onClose={onClose}
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
          >
            {t.details.close}
          </button>
          <Link
            to={`${DETAIL_ROUTE[entry.source]}/${entry.id}`}
            className="px-4 py-2 rounded-lg text-sm text-white flex items-center gap-2"
            style={{ backgroundColor: primary }}
          >
            <ExternalLink style={{ width: 14, height: 14 }} />
            {t.actions.open}
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <LogLevelBadge level={entry.level} label={t.levels[entry.level]} size="md" />
          <span className="text-sm text-gray-900">{entry.name}</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t.details.time}>{dateTime.format(new Date(entry.createdAt))}</Field>
          <Field label={t.details.status}>
            {t.sources[entry.source]} · {statusLabel(t, entry.status)}
          </Field>
          <Field label={t.log.user}>{userName}</Field>
          <Field label={t.log.duration}>{formatDuration(entry.durationMs)}</Field>
          {entry.browsers.length > 0 && <Field label={t.log.browsers}>{entry.browsers.join(", ")}</Field>}
          {entry.url && (
            <Field label={t.details.url}>
              <a href={entry.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                {entry.url}
              </a>
            </Field>
          )}
        </div>
        {entry.error && (
          <Field label={t.details.error}>
            <pre className="p-3 rounded-lg bg-red-50 text-xs text-red-700 whitespace-pre-wrap">{entry.error}</pre>
          </Field>
        )}
        {Object.keys(extra).length > 0 && (
          <Field label={t.details.extra}>
            <pre className="p-3 rounded-lg bg-gray-50 text-xs overflow-x-auto">{JSON.stringify(extra, null, 2)}</pre>
          </Field>
        )}
        <Field label={t.details.id}>
          <code className="text-xs text-gray-500">{entry.id}</code>
        </Field>
      </div>
    </Modal>
  );
}

function ExportModal({
  t,
  filters,
  total,
  userName,
  onClose,
}: {
  t: LogsReportsCopy;
  filters: LogFilters;
  total: number;
  userName: (id: string) => string;
  onClose: () => void;
}) {
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [truncatedAt, setTruncatedAt] = useState<number | null>(null);

  const run = async () => {
    setBusy(true);
    setError(false);
    try {
      const { items, truncated, limit } = await exportLogs(filters);
      const rows = items.map((e) => ({
        time: e.createdAt,
        level: e.level,
        source: e.source,
        status: e.status,
        name: e.name,
        url: e.url ?? "",
        browsers: e.browsers.join(" "),
        user: userName(e.userId),
        userId: e.userId,
        durationMs: e.durationMs ?? "",
        error: e.error ?? "",
        id: e.id,
      }));
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      if (format === "csv") {
        const header = Object.keys(rows[0] ?? { time: "" });
        const lines = [header.map(csvCell).join(","), ...rows.map((r) => Object.values(r).map(csvCell).join(","))];
        // BOM so Excel reads UTF-8 (Turkish / German characters) correctly.
        download(`activity-log-${stamp}.csv`, `${UTF8_BOM}${lines.join("\r\n")}`, "text/csv;charset=utf-8");
      } else {
        const full = items.map((e) => ({ ...e, user: userName(e.userId) }));
        download(`activity-log-${stamp}.json`, JSON.stringify(full, null, 2), "application/json");
      }
      if (truncated) setTruncatedAt(limit);
      else onClose();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const options: { key: ExportFormat; label: string; hint: string }[] = [
    { key: "csv", label: t.exportModal.csv, hint: t.exportModal.csvHint },
    { key: "json", label: t.exportModal.json, hint: t.exportModal.jsonHint },
  ];

  return (
    <Modal
      title={t.exportModal.title}
      onClose={onClose}
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
          >
            {truncatedAt !== null ? t.details.close : t.exportModal.cancel}
          </button>
          <button
            onClick={run}
            disabled={busy || total === 0}
            className="px-4 py-2 rounded-lg text-sm text-white flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: primary }}
          >
            {busy ? <Loader2 className="animate-spin" style={{ width: 14, height: 14 }} /> : <Download style={{ width: 14, height: 14 }} />}
            {t.exportModal.download}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="text-sm text-gray-700 mb-3">{t.exportModal.format}</p>
          <div className="grid grid-cols-2 gap-3">
            {options.map((o) => (
              <button
                key={o.key}
                onClick={() => setFormat(o.key)}
                aria-pressed={format === o.key}
                className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  format === o.key ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <p className="text-sm text-gray-900">{o.label}</p>
                <p className="text-xs text-gray-500 mt-1">{o.hint}</p>
              </button>
            ))}
          </div>
        </div>
        <p className="p-4 rounded-xl text-sm text-gray-600" style={{ backgroundColor: bg }}>
          {fill(t.exportModal.matching, { n: total.toLocaleString(), range: t.ranges[filters.range] })}
        </p>
        {truncatedAt !== null && (
          <p className="text-sm text-amber-600">{fill(t.exportModal.truncated, { limit: truncatedAt.toLocaleString() })}</p>
        )}
        {error && <p className="text-sm text-red-600">{t.exportModal.failed}</p>}
      </div>
    </Modal>
  );
}
