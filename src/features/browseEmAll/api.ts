// src/features/browseEmAll/api.ts
// Client for the M10 BrowseEmAll service (live testing, compare, visual, analytics, recorder, grid).
import { BEA_BASE_URL, browseEmAllApi } from "@/shared/lib/api";
import { getApiErrorStatus } from "@/shared/lib/apiError";
import { useUserStore } from "@/shared/stores/user-store";
import type {
  AnalyticsPage,
  AnalyticsReport,
  BeaSettings,
  BeaStats,
  BrowserInfo,
  BrowserName,
  DashboardData,
  CompareSnapshot,
  Comparison,
  ComparisonSummary,
  ExportLanguage,
  Grid,
  GridStatus,
  LiveSession,
  LogEntry,
  LogFilters,
  LogPage,
  LogSummary,
  Locator,
  SelectorHealth,
  Suite,
  TestDetail,
  TestRunDetail,
  TestRunSummary,
  TestSummary,
  VisualRun,
  VisualShot,
} from "@/entities/browseEmAll";

// Attach the tenant user's token and end the session when the service rejects it.
browseEmAllApi.interceptors.request.use((cfg) => {
  const token = useUserStore.getState().token;
  if (token) cfg.headers.set("Authorization", `Bearer ${token}`);
  return cfg;
});
browseEmAllApi.interceptors.response.use(undefined, (error) => {
  if (getApiErrorStatus(error) === 401) useUserStore.getState().logout();
  return Promise.reject(error);
});

/** Signed artifact paths come back relative to the service root. */
export function artifactUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${BEA_BASE_URL}${path}`;
}

/** WebSocket URL of a running browser session (token travels as a query parameter). */
export function sessionSocketUrl(sessionId: string): string {
  const token = useUserStore.getState().token ?? "";
  const base = new URL(BEA_BASE_URL, window.location.href);
  base.protocol = base.protocol === "https:" ? "wss:" : "ws:";
  base.pathname = `${base.pathname.replace(/\/+$/, "")}/live/sessions/${sessionId}/ws`;
  base.search = `?token=${encodeURIComponent(token)}`;
  return base.toString();
}

/** Absolute service URL, for the browser extension's connection settings. */
export function serviceOrigin(): string {
  return new URL(BEA_BASE_URL, window.location.href).toString().replace(/\/+$/, "");
}

const get = async <T>(url: string, params?: Record<string, unknown>) => (await browseEmAllApi.get<T>(url, { params })).data;
const post = async <T>(url: string, body?: unknown) => (await browseEmAllApi.post<T>(url, body ?? {})).data;
const put = async <T>(url: string, body: unknown) => (await browseEmAllApi.put<T>(url, body)).data;
const del = async <T = { ok: true }>(url: string) => (await browseEmAllApi.delete<T>(url)).data;

// ── General ──
export const getStats = () => get<BeaStats>("/stats");
export const getDashboard = () => get<DashboardData>("/dashboard");

// ── Activity log ──
const logParams = (f: LogFilters) => ({ range: f.range, level: f.level, source: f.source, q: f.q?.trim() || undefined });
export const listLogs = (filters: LogFilters, page: number, pageSize: number) =>
  get<LogPage>("/logs", { ...logParams(filters), page, pageSize });
export const getLogSummary = (range: LogFilters["range"]) => get<LogSummary>("/logs/summary", { range });
export const exportLogs = (filters: LogFilters) =>
  get<{ items: LogEntry[]; truncated: boolean; limit: number }>("/logs/export", logParams(filters));
export const listBrowsers = async () => (await get<{ items: BrowserInfo[] }>("/browsers")).items;

// ── Live testing ──
export const listLiveSessions = async () => (await get<{ items: LiveSession[] }>("/live/sessions", { limit: 20 })).items;
export const createLiveSession = async (body: { url: string; browser: BrowserName; resolution: string }) =>
  (await post<{ session: LiveSession }>("/live/sessions", body)).session;
export const getLiveSession = async (id: string) => (await get<{ session: LiveSession }>(`/live/sessions/${id}`)).session;
export const closeLiveSession = (id: string) => del(`/live/sessions/${id}`);

// ── Compare ──
export const listComparisons = async () => (await get<{ items: ComparisonSummary[] }>("/compare", { limit: 20 })).items;
export const createComparison = (body: { url: string; browsers: BrowserName[]; resolution: string }) =>
  post<{ comparison: Comparison; warnings: string[] }>("/compare", body);
export const getComparison = async (id: string) => (await get<{ comparison: Comparison }>(`/compare/${id}`)).comparison;
/** Captures every running browser; the first selected browser is the reference. */
export const snapshotComparison = async (id: string) => (await post<{ snapshot: CompareSnapshot }>(`/compare/${id}/snapshot`)).snapshot;
export const closeComparison = (id: string) => del(`/compare/${id}`);

// ── Visual testing ──
export const listVisualRuns = async () => (await get<{ items: VisualRun[] }>("/visual/runs", { limit: 20 })).items;
export const createVisualRun = async (body: {
  url: string;
  browsers: BrowserName[];
  resolutions: string[];
  fullPage: boolean;
  delayMs: number;
  tolerance: number;
  referenceBrowser?: BrowserName;
}) => (await post<{ run: VisualRun }>("/visual/runs", body)).run;
export const getVisualRun = (id: string) => get<{ run: VisualRun; shots: VisualShot[] }>(`/visual/runs/${id}`);
export const approveVisualShots = (id: string, shotIds?: string[]) =>
  post<{ run: VisualRun; shots: VisualShot[] }>(`/visual/runs/${id}/approve`, shotIds ? { shotIds } : {});
export const rerunVisual = async (id: string) => (await post<{ id: string }>(`/visual/runs/${id}/rerun`)).id;

// ── Page analytics ──
export const listAnalyticsReports = async () => (await get<{ items: AnalyticsReport[] }>("/analytics/reports", { limit: 20 })).items;
export const createAnalyticsReport = async (body: { url: string; browsers: BrowserName[]; maxPages: number }) =>
  (await post<{ report: AnalyticsReport }>("/analytics/reports", body)).report;
export const getAnalyticsReport = (id: string) => get<{ report: AnalyticsReport; pages: AnalyticsPage[] }>(`/analytics/reports/${id}`);

// ── Test recorder ──
export const listTests = async () => (await get<{ items: TestSummary[] }>("/recorder/tests")).items;
export const createTest = async (body: { name: string; startUrl: string; description?: string; viewport?: { width: number; height: number } }) =>
  (await post<{ test: TestDetail }>("/recorder/tests", body)).test;
export const getTest = async (id: string) => (await get<{ test: TestDetail }>(`/recorder/tests/${id}`)).test;
export const updateTest = async (id: string, body: Partial<Pick<TestDetail, "name" | "startUrl" | "description" | "viewport" | "tags" | "steps" | "useSessionState">>) =>
  (await put<{ test: TestDetail }>(`/recorder/tests/${id}`, body)).test;
export const deleteTest = (id: string) => del(`/recorder/tests/${id}`);
export const duplicateTest = async (id: string) => (await post<{ test: TestSummary }>(`/recorder/tests/${id}/duplicate`)).test;
export const clearSessionState = (id: string) => del(`/recorder/tests/${id}/session-state`);
export const startRecording = async (
  id: string,
  body: { browser: BrowserName; resolution?: string; mode: "append" | "replace"; paused: boolean; useSessionState: boolean },
) => (await post<{ session: LiveSession }>(`/recorder/tests/${id}/record`, body)).session;
export const importChromeRecording = (recording: unknown, name?: string) =>
  post<{ test: TestSummary; warnings: string[] }>("/recorder/import", { recording, name });
export const exportTest = (id: string, language: ExportLanguage) =>
  get<{ fileName: string; code: string }>(`/recorder/tests/${id}/export`, { language });
export const runTest = async (id: string, body: { browsers: BrowserName[]; engine: "playwright" | "grid"; gridId?: string }) =>
  (await post<{ runs: TestRunSummary[] }>(`/recorder/tests/${id}/run`, body)).runs;
export const listRuns = async (params: { testId?: string; batchId?: string; limit?: number } = {}) =>
  (await get<{ items: TestRunSummary[] }>("/recorder/runs", params)).items;
export const getRun = async (id: string) => (await get<{ run: TestRunDetail }>(`/recorder/runs/${id}`)).run;
export const cancelRun = (id: string) => post(`/recorder/runs/${id}/cancel`);
export const repairStep = async (testId: string, stepId: string, body: { runId: string; decision: "accept" | "reject"; locator?: Locator }) =>
  (await post<{ ok: true; test: TestDetail }>(`/recorder/tests/${testId}/steps/${stepId}/repair`, body)).test;
export const getSelectorHealth = () => get<SelectorHealth>("/recorder/health");

export const listSuites = async () => (await get<{ items: Suite[] }>("/recorder/suites")).items;
export const createSuite = async (body: { name: string; testIds: string[]; browsers: BrowserName[] }) =>
  (await post<{ suite: Suite }>("/recorder/suites", body)).suite;
export const deleteSuite = (id: string) => del(`/recorder/suites/${id}`);
export const runSuite = (id: string, body: { engine: "playwright" | "grid"; gridId?: string; browsers?: BrowserName[] }) =>
  post<{ batchId: string; runs: TestRunSummary[] }>(`/recorder/suites/${id}/run`, body);

export const getSettings = () => get<{ settings: BeaSettings; defaults: BeaSettings }>("/settings");
export const saveSettings = async (settings: Partial<BeaSettings>) => (await put<{ settings: BeaSettings }>("/settings", settings)).settings;

// ── Selenium Grid ──
export const listGrids = async () => (await get<{ items: Grid[] }>("/grids")).items;
export const addGrid = async (body: { name: string; url: string; registrationSecret?: string }) => (await post<{ grid: Grid }>("/grids", body)).grid;
export const removeGrid = (id: string) => del(`/grids/${id}`);
export const getGridStatus = async (id: string) => (await get<{ status: GridStatus }>(`/grids/${id}/status`)).status;
export const drainGridNode = (gridId: string, nodeId: string) => post(`/grids/${gridId}/nodes/${encodeURIComponent(nodeId)}/drain`);
export const killGridSession = (gridId: string, sessionId: string) => del(`/grids/${gridId}/sessions/${encodeURIComponent(sessionId)}`);
