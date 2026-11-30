// pages/testEnvironments/tabs/ManualTabs.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart2, Camera, GitCompare, Globe, Play } from "lucide-react";
import type { BrowserName } from "@/entities/browseEmAll";
import { resolutions } from "@/entities/testEnvironments";
import {
  createAnalyticsReport, createComparison, createLiveSession, createVisualRun, listAnalyticsReports, listComparisons, listLiveSessions,
  listVisualRuns,
} from "@/features/browseEmAll/api";
import { isActiveStatus, useBrowserAvailability, useCanWrite, useResource } from "@/features/browseEmAll/hooks";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { BrowserSelector } from "../components/BrowserSelector";
import { TestCard } from "../components/TestCard";
import { Button, ChipSelect, Empty, ErrorBanner, Field, Loading, Panel } from "../components/ui";
import { BROWSER_LABEL, browserList, formatDuration, inputCls, pct, useT } from "../lib";

const BASE = "/admin/test-environments";

function UrlInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useT();
  return (
    <Field label={t.fields.url} className="flex-1 min-w-[260px]">
      <div className="relative">
        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" style={{ width: 14, height: 14 }} />
        <input type="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://..." className={`${inputCls} pl-9`} />
      </div>
    </Field>
  );
}

function ResolutionSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useT();
  return (
    <Field label={t.fields.resolution}>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} cursor-pointer`}>
        {resolutions.map((r) => (
          <option key={r.value} value={r.value}>{r.label}</option>
        ))}
      </select>
    </Field>
  );
}

function RecentPanel({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <Panel
      title={title}
      bodyClassName=""
      right={<span className="px-2 py-0.5 rounded-full text-xs text-white bg-green-500">{count}</span>}
    >
      {children}
    </Panel>
  );
}

const normalizeUrl = (u: string) => {
  const v = u.trim();
  return v && !/^https?:\/\//i.test(v) ? `https://${v}` : v;
};

/** Shared submit handling: busy flag + error message. */
function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, submit };
}

// ── Live ─────────────────────────────────────────────────────────────────────

export function LiveTab() {
  const t = useT();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const availability = useBrowserAvailability();
  const [url, setUrl] = useState("");
  const [browser, setBrowser] = useState<string[]>(["chrome"]);
  const [resolution, setResolution] = useState("1440x900");
  const { busy, error, setError, submit } = useSubmit();
  const recent = useResource(listLiveSessions, [], { intervalMs: 10_000 });

  return (
    <div className="space-y-5">
      {canWrite && (
        <Panel title={t.panels.liveConfig}>
          <ErrorBanner message={error} onClose={() => setError(null)} />
          <form
            className="flex flex-wrap gap-4 items-end"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(async () => {
                const s = await createLiveSession({ url: normalizeUrl(url), browser: browser[0] as BrowserName, resolution });
                navigate(`${BASE}/live/${s.id}`);
              });
            }}
          >
            <UrlInput value={url} onChange={setUrl} />
            <ResolutionSelect value={resolution} onChange={setResolution} />
            <Field label={t.fields.browser}>
              <BrowserSelector selected={browser} onChange={setBrowser} availability={availability} />
            </Field>
            <Button type="submit" icon={Play} busy={busy} disabled={!url.trim() || !browser.length}>
              {t.actions.runTest}
            </Button>
          </form>
        </Panel>
      )}
      <RecentPanel title={t.panels.recentLive} count={recent.data?.length ?? 0}>
        {recent.loading && !recent.data ? (
          <Loading />
        ) : !recent.data?.length ? (
          <Empty>{recent.error ?? t.empty.live}</Empty>
        ) : (
          recent.data.map((s) => (
            <TestCard
              key={s.id}
              url={s.url}
              meta={`${BROWSER_LABEL[s.browser]} · ${s.resolution} · ${formatDuration(s.durationMs)}`}
              status={s.active ? "running" : s.status}
              timestamp={s.startedAt}
              onView={() => navigate(s.kind === "record" && s.testId ? `${BASE}/recorder/${s.testId}` : `${BASE}/live/${s.id}`)}
            />
          ))
        )}
      </RecentPanel>
    </div>
  );
}

// ── Compare ──────────────────────────────────────────────────────────────────

export function CompareTab() {
  const t = useT();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const availability = useBrowserAvailability();
  const [url, setUrl] = useState("");
  const [browsers, setBrowsers] = useState<string[]>(["chrome", "firefox"]);
  const [resolution, setResolution] = useState("1440x900");
  const { busy, error, setError, submit } = useSubmit();
  const recent = useResource(listComparisons, [], { intervalMs: 10_000 });

  return (
    <div className="space-y-5">
      {canWrite && (
        <Panel title={t.panels.crossBrowser}>
          <ErrorBanner message={error} onClose={() => setError(null)} />
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(async () => {
                const res = await createComparison({ url: normalizeUrl(url), browsers: browsers as BrowserName[], resolution });
                navigate(`${BASE}/compare/${res.comparison.id}`);
              });
            }}
          >
            <div className="flex flex-wrap gap-4 items-end">
              <UrlInput value={url} onChange={setUrl} />
              <ResolutionSelect value={resolution} onChange={setResolution} />
            </div>
            <Field label={t.fields.compareBrowsers}>
              <BrowserSelector selected={browsers} onChange={setBrowsers} multi availability={availability} />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" icon={GitCompare} busy={busy} disabled={!url.trim() || browsers.length < 2}>
                {t.actions.runComparison}
              </Button>
            </div>
          </form>
        </Panel>
      )}
      <RecentPanel title={t.panels.recentCompare} count={recent.data?.length ?? 0}>
        {recent.loading && !recent.data ? (
          <Loading />
        ) : !recent.data?.length ? (
          <Empty>{recent.error ?? t.empty.compare}</Empty>
        ) : (
          recent.data.map((c) => (
            <TestCard
              key={c.id}
              url={c.url}
              meta={`${c.browsers.map((b) => BROWSER_LABEL[b]).join(" vs ")} · ${c.resolution}`}
              extra={c.maxMismatchPct != null ? `${pct(c.maxMismatchPct)} ${t.compare.mismatch}` : undefined}
              status={c.status}
              timestamp={c.createdAt}
              onView={() => navigate(`${BASE}/compare/${c.id}`)}
            />
          ))
        )}
      </RecentPanel>
    </div>
  );
}

// ── Visual ───────────────────────────────────────────────────────────────────

export function VisualTab() {
  const t = useT();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const availability = useBrowserAvailability();
  const [url, setUrl] = useState("");
  const [browsers, setBrowsers] = useState<string[]>(["chrome"]);
  const [res, setRes] = useState<string[]>(["1440x900"]);
  const [fullPage, setFullPage] = useState(false);
  const [delayMs, setDelayMs] = useState(500);
  const [tolerance, setTolerance] = useState(0.1);
  const { busy, error, setError, submit } = useSubmit();
  const recent = useResource(listVisualRuns, [], { intervalMs: 4000, shouldPoll: (d) => !!d?.some((r) => isActiveStatus(r.status)) });

  return (
    <div className="space-y-5">
      {canWrite && (
        <Panel title={t.panels.visualConfig}>
          <ErrorBanner message={error} onClose={() => setError(null)} />
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(async () => {
                const run = await createVisualRun({
                  url: normalizeUrl(url),
                  browsers: browsers as BrowserName[],
                  resolutions: res,
                  fullPage,
                  delayMs,
                  tolerance,
                  referenceBrowser: browsers[0] as BrowserName,
                });
                navigate(`${BASE}/visual/${run.id}`);
              });
            }}
          >
            <UrlInput value={url} onChange={setUrl} />
            <Field label={t.fields.resolutions}>
              <ChipSelect options={resolutions} selected={res} onChange={setRes} />
            </Field>
            <Field label={t.fields.browsers}>
              <BrowserSelector selected={browsers} onChange={setBrowsers} multi availability={availability} />
            </Field>
            <div className="flex flex-wrap gap-4 items-end">
              <Field label={t.fields.delay}>
                <input type="number" min={0} max={30000} step={250} value={delayMs} onChange={(e) => setDelayMs(Number(e.target.value))} className={`${inputCls} w-32`} />
              </Field>
              <Field label={t.fields.tolerance}>
                <input type="number" min={0} max={100} step={0.05} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className={`${inputCls} w-32`} />
              </Field>
              <label className="flex items-center gap-2 text-sm text-gray-600 pb-2 cursor-pointer">
                <input type="checkbox" checked={fullPage} onChange={(e) => setFullPage(e.target.checked)} />
                {t.fields.fullPage}
              </label>
              <span className="flex-1" />
              <Button type="submit" icon={Camera} busy={busy} disabled={!url.trim() || !browsers.length || !res.length}>
                {t.actions.generateScreenshots}
              </Button>
            </div>
          </form>
        </Panel>
      )}
      <RecentPanel title={t.panels.recentVisual} count={recent.data?.length ?? 0}>
        {recent.loading && !recent.data ? (
          <Loading />
        ) : !recent.data?.length ? (
          <Empty>{recent.error ?? t.empty.visual}</Empty>
        ) : (
          recent.data.map((r) => (
            <TestCard
              key={r.id}
              url={r.url}
              meta={`${browserList(r.browsers)} · ${r.resolutions.join(", ")}`}
              extra={`${r.counts.total} ${t.visual.shots.toLowerCase()}`}
              status={r.status}
              timestamp={r.createdAt}
              onView={() => navigate(`${BASE}/visual/${r.id}`)}
            />
          ))
        )}
      </RecentPanel>
    </div>
  );
}

// ── Analytics ────────────────────────────────────────────────────────────────

const ms = (v?: number) => (v == null ? "–" : v >= 1000 ? `${(v / 1000).toFixed(1)}s` : `${Math.round(v)}ms`);

export function AnalyticsTab() {
  const t = useT();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const availability = useBrowserAvailability();
  const [url, setUrl] = useState("");
  const [browsers, setBrowsers] = useState<string[]>(["chrome"]);
  const [maxPages, setMaxPages] = useState(1);
  const { busy, error, setError, submit } = useSubmit();
  const recent = useResource(listAnalyticsReports, [], { intervalMs: 4000, shouldPoll: (d) => !!d?.some((r) => isActiveStatus(r.status)) });

  return (
    <div className="space-y-5">
      {canWrite && (
        <Panel title={t.panels.analyticsConfig}>
          <ErrorBanner message={error} onClose={() => setError(null)} />
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(async () => {
                const r = await createAnalyticsReport({ url: normalizeUrl(url), browsers: browsers as BrowserName[], maxPages });
                navigate(`${BASE}/analytics/${r.id}`);
              });
            }}
          >
            <div className="flex flex-wrap gap-4 items-end">
              <UrlInput value={url} onChange={setUrl} />
              <Field label={t.fields.maxPages}>
                <input type="number" min={1} max={20} value={maxPages} onChange={(e) => setMaxPages(Number(e.target.value))} className={`${inputCls} w-28`} />
              </Field>
            </div>
            <Field label={t.fields.browsers}>
              <BrowserSelector selected={browsers} onChange={setBrowsers} multi availability={availability} />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" icon={BarChart2} busy={busy} disabled={!url.trim() || !browsers.length}>
                {t.actions.generateAnalytics}
              </Button>
            </div>
          </form>
        </Panel>
      )}
      <RecentPanel title={t.panels.recentAnalytics} count={recent.data?.length ?? 0}>
        {recent.loading && !recent.data ? (
          <Loading />
        ) : !recent.data?.length ? (
          <Empty>{recent.error ?? t.empty.analytics}</Empty>
        ) : (
          recent.data.map((r) => {
            const v = r.summary?.mainVitals?.[r.summary.primaryBrowser];
            return (
              <TestCard
                key={r.id}
                url={r.url}
                meta={browserList(r.browsers)}
                extra={
                  r.summary
                    ? `${t.analytics.score} ${r.summary.score} · LCP ${ms(v?.lcp)} · FCP ${ms(v?.fcp)} · CLS ${v?.cls != null ? v.cls.toFixed(2) : "–"}`
                    : undefined
                }
                status={r.status}
                timestamp={r.createdAt}
                onView={() => navigate(`${BASE}/analytics/${r.id}`)}
              />
            );
          })
        )}
      </RecentPanel>
    </div>
  );
}
