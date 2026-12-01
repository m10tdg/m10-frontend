// Shapes returned by the M10 BrowseEmAll service.

export type BrowserName = "chrome" | "firefox" | "safari" | "edge";

export interface BrowserInfo {
  name: BrowserName;
  label: string;
  available: boolean;
  version?: string;
  error?: string;
}

export interface BeaStats {
  totalTests: number;
  todayTests: number;
  passed: number;
  failed: number;
  avgDurationSec: number;
}

// ── Live & compare ───────────────────────────────────────────────────────────

export interface LiveSession {
  id: string;
  kind: "live" | "compare" | "record";
  url: string;
  browser: BrowserName;
  resolution: string;
  status: string;
  active: boolean;
  error?: string | null;
  compareGroupId?: string | null;
  testId?: string | null;
  startedAt: string;
  endedAt?: string | null;
  durationMs?: number | null;
}

export interface LayoutDifference {
  path: string;
  tag: string;
  text?: string;
  kind: "moved" | "resized" | "missing" | "extra";
  reference?: { x: number; y: number; width: number; height: number };
  actual?: { x: number; y: number; width: number; height: number };
  magnitude: number;
}

export interface CompareSnapshot {
  takenAt: string;
  reference: string;
  browsers: {
    browser: BrowserName;
    sessionId: string;
    url: string;
    imageUrl: string | null;
    diffUrl: string | null;
    mismatchPct?: number;
    layoutDiffs?: LayoutDifference[];
    error?: string;
  }[];
}

export interface Comparison {
  id: string;
  url: string;
  browsers: BrowserName[];
  resolution: string;
  status: string;
  active: boolean;
  createdAt: string;
  endedAt?: string | null;
  sessions: LiveSession[];
  snapshot: CompareSnapshot | null;
}

export interface ComparisonSummary {
  id: string;
  url: string;
  browsers: BrowserName[];
  resolution: string;
  status: string;
  active: boolean;
  maxMismatchPct: number | null;
  createdAt: string;
}

// ── Visual ───────────────────────────────────────────────────────────────────

export interface VisualRun {
  id: string;
  url: string;
  browsers: BrowserName[];
  resolutions: string[];
  fullPage: boolean;
  delayMs: number;
  tolerance: number;
  referenceBrowser: BrowserName;
  status: string;
  error?: string | null;
  createdAt: string;
  finishedAt?: string | null;
  durationMs?: number | null;
  counts: { total: number; passed: number; failed: number; new: number; error: number };
}

export interface VisualShot {
  id: string;
  browser: BrowserName;
  resolution: string;
  status: "pending" | "new" | "passed" | "failed" | "approved" | "error";
  error?: string | null;
  imageUrl: string | null;
  imageWidth?: number | null;
  imageHeight?: number | null;
  hasBaseline: boolean;
  diffUrl: string | null;
  mismatchPct: number | null;
  refDiffUrl: string | null;
  refMismatchPct: number | null;
}

// ── Analytics ────────────────────────────────────────────────────────────────

export interface Vitals {
  ttfb?: number;
  fcp?: number;
  lcp?: number;
  cls?: number;
  tbt?: number;
  domContentLoaded?: number;
  load?: number;
  domNodes?: number;
  transferBytes?: number;
  requestCount?: number;
  error?: string;
}

export type IssueCategory =
  | "network"
  | "javascript"
  | "html"
  | "css"
  | "compatibility"
  | "performance"
  | "seo"
  | "accessibility"
  | "security";

export interface AnalyticsIssue {
  category: IssueCategory;
  severity: "error" | "warning" | "info";
  message: string;
  resource?: string;
  line?: number;
  column?: number;
  feature?: string;
  browsers?: string[];
  count?: number;
}

export interface AnalyticsSummary {
  pages: number;
  score: number;
  counts: Record<string, { error: number; warning: number; info: number }>;
  mainVitals: Record<string, Vitals>;
  primaryBrowser: BrowserName;
  compatTargets: Record<string, string>;
}

export interface AnalyticsReport {
  id: string;
  url: string;
  browsers: BrowserName[];
  maxPages: number;
  status: string;
  error?: string | null;
  summary: AnalyticsSummary | null;
  createdAt: string;
  finishedAt?: string | null;
  durationMs?: number | null;
}

export interface AnalyticsPage {
  id: string;
  url: string;
  httpStatus?: number | null;
  vitals: Record<string, Vitals>;
  issues: AnalyticsIssue[];
  score: number | null;
}

// ── Recorder ─────────────────────────────────────────────────────────────────

export type LocatorKind = "testid" | "role" | "label" | "placeholder" | "id" | "name" | "css" | "text" | "xpath";

export interface Locator {
  kind: LocatorKind;
  value: string;
  scope?: string;
  matches?: number;
}

export interface Fingerprint {
  tag: string;
  accessibleName?: string;
  text?: string;
  role?: string;
  [key: string]: unknown;
}

export interface Target {
  frames?: string[];
  locators: Locator[];
  fingerprint?: Fingerprint;
}

export const ACTION_TYPES = [
  "navigate", "click", "dblclick", "rightclick", "hover", "fill", "press", "select",
  "check", "uncheck", "scroll", "upload", "wait", "screenshot", "dialog",
] as const;
export const ASSERTION_TYPES = [
  "assertText", "assertVisible", "assertHidden", "assertValue", "assertChecked",
  "assertEnabled", "assertUrl", "assertTitle", "assertCount",
] as const;
export type StepType = (typeof ACTION_TYPES)[number] | (typeof ASSERTION_TYPES)[number];

export interface Step {
  id: string;
  type: StepType;
  target?: Target;
  value?: string;
  expected?: { text?: string; match?: "equals" | "contains" | "regex"; count?: number; checked?: boolean; enabled?: boolean };
  description?: string;
  waitHint?: { appeared?: string[]; urlChanged?: boolean };
  timeoutMs?: number;
  optional?: boolean;
}

export interface TestSummary {
  id: string;
  name: string;
  description?: string | null;
  startUrl: string;
  viewport?: { width: number; height: number } | null;
  tags: string[];
  stepCount: number;
  assertionCount: number;
  version: number;
  useSessionState: boolean;
  hasSessionState: boolean;
  sessionStateSavedAt?: string | null;
  lastRunAt?: string | null;
  lastStatus?: string | null;
  recording: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TestDetail extends TestSummary {
  steps: Step[];
}

export type FailureClass = "locator" | "healing_rejected" | "assertion" | "timing" | "navigation" | "authentication" | "browser_crash" | "script";

export interface StepResult {
  stepId: string;
  index: number;
  type: StepType;
  status: "passed" | "failed" | "skipped" | "healed";
  durationMs: number;
  via?: "primary" | "backup" | "similarity";
  locatorIndex?: number;
  score?: number;
  agreement?: number;
  warnings: string[];
  message?: string;
  failureClass?: FailureClass;
  actual?: string;
  suggested?: Locator[];
  topCandidates?: { score: number; tag: string; text?: string }[];
  screenshotUrl?: string | null;
  attempts?: number;
}

export interface TestRunSummary {
  id: string;
  testId: string | null;
  testName: string;
  testVersion: number;
  suiteId?: string | null;
  batchId?: string | null;
  browser: BrowserName;
  engine: "playwright" | "grid";
  gridId?: string | null;
  status: string;
  strictPassed?: boolean | null;
  attempts: number;
  failureClass?: FailureClass | null;
  error?: string | null;
  stepsTotal: number;
  stepsDone: number;
  healedSteps: number;
  durationMs?: number | null;
  createdAt: string;
  startedAt?: string | null;
  finishedAt?: string | null;
}

export interface TestRunDetail extends TestRunSummary {
  steps: Step[];
  startUrl: string;
  stepResults: StepResult[];
}

export interface SelectorHealth {
  runs: number;
  passRate: number | null;
  strictPassRate: number | null;
  flakyRate: number | null;
  byLocatorKind: Record<string, { primary: number; backup: number; similarity: number; failed: number }>;
  failureClasses: Record<string, number>;
  fragileSteps: { test: string; step: number; healed: number; failed: number }[];
}

export interface Suite {
  id: string;
  name: string;
  description?: string | null;
  testIds: string[];
  browsers: BrowserName[];
  createdAt: string;
  updatedAt: string;
}

export interface BeaSettings {
  testIdAttributes: string[];
  healing: { enabled: boolean; minScore: number; minMargin: number; minAgreement: number };
  run: { retries: number; stepTimeoutMs: number; assertionTimeoutMs: number; healAfterMs: number };
  compatTargets: Record<string, string>;
}

export type ExportLanguage = "playwright-ts" | "selenium-js" | "python" | "java" | "csharp" | "ruby";

// ── Selenium Grid ────────────────────────────────────────────────────────────

export interface GridNode {
  id: string;
  uri: string;
  status: string;
  maxSession: number;
  slotCount: number;
  sessionCount: number;
  version: string;
  os: string;
  browsers: { name: string; version?: string; platform?: string; slots: number }[];
}

export interface GridSession {
  id: string;
  nodeId: string;
  browser: string;
  browserVersion?: string;
  startTime: string;
  durationMs: number;
  name?: string;
}

export interface GridStatus {
  reachable: boolean;
  error?: string;
  version?: string;
  totalSlots: number;
  nodeCount: number;
  sessionCount: number;
  queueSize: number;
  maxSession: number;
  nodes: GridNode[];
  sessions: GridSession[];
}

export interface Grid {
  id: string;
  name: string;
  url: string;
  shared: boolean;
  canDrain: boolean;
  status: GridStatus;
}

// ── Admin dashboard ──────────────────────────────────────────────────────────

export type DashboardKind = "live" | "compare" | "visual" | "analytics" | "recorder";
export type DashboardStatus = "passed" | "failed" | "running" | "queued" | "cancelled";

export interface DashboardItem {
  id: string;
  kind: DashboardKind;
  name: string;
  url: string | null;
  browsers: string[];
  userId: string;
  status: DashboardStatus;
  durationMs: number | null;
  error: string | null;
  createdAt: string;
}

export interface DashboardData {
  overview: {
    total: number;
    passed: number;
    failed: number;
    running: number;
    queued: number;
    thisWeek: number;
    lastWeek: number;
    passedThisWeek: number;
    failedThisWeek: number;
  };
  trend: { date: string; passed: number; failed: number }[];
  recent: DashboardItem[];
  failures: DashboardItem[];
  topUsers: { userId: string; tests: number; passed: number }[];
  environments: {
    browsers: { name: BrowserName; label: string; available: boolean; version: string | null; active: number }[];
    grids: {
      id: string;
      name: string;
      shared: boolean;
      reachable: boolean;
      sessionCount: number;
      totalSlots: number;
      queueSize: number;
      nodeCount: number;
    }[];
  };
}

// ── Activity log ─────────────────────────────────────────────────────────────

export type LogLevel = "error" | "warning" | "info" | "success";
export type LogRange = "24h" | "7d" | "30d" | "90d";

export interface LogEntry {
  id: string;
  createdAt: string;
  level: LogLevel;
  source: DashboardKind;
  /** The feature's own status (e.g. "flaky", "closed", "warning"). */
  status: string;
  outcome: DashboardStatus;
  name: string;
  url: string | null;
  browsers: string[];
  userId: string;
  durationMs: number | null;
  error: string | null;
  details: Record<string, unknown>;
}

export interface LogFilters {
  range: LogRange;
  level?: LogLevel;
  source?: DashboardKind;
  q?: string;
}

export interface LogPage {
  items: LogEntry[];
  page: number;
  pageSize: number;
  total: number;
}

export interface LogSummary {
  range: LogRange;
  unit: "hour" | "day";
  total: number;
  previousTotal: number;
  today: number;
  avgDurationMs: number | null;
  byLevel: Record<LogLevel, number>;
  bySource: { source: DashboardKind; total: number; errors: number }[];
  timeline: ({ bucket: string } & Record<LogLevel, number>)[];
}
