// pages/testEnvironments/AnalyticsReportPage.tsx
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import type { AnalyticsIssue, IssueCategory, Vitals } from "@/entities/browseEmAll";
import { getAnalyticsReport } from "@/features/browseEmAll/api";
import { isActiveStatus, useResource } from "@/features/browseEmAll/hooks";
import { useLangStore } from "@/shared/stores/langStore";
import { danger, success, warning } from "@/shared/styles/colors";
import { StatusBadge } from "./components/StatusBadge";
import { ErrorBanner, Loading, PageShell, Panel } from "./components/ui";
import { BROWSER_LABEL, browserList, formatDate, formatDuration, inputCls, useT } from "./lib";

const CATEGORIES: IssueCategory[] = ["network", "javascript", "html", "css", "compatibility", "performance", "seo", "accessibility", "security"];

// Web Vitals thresholds (good / needs improvement), in ms except CLS.
const THRESHOLDS: Record<string, [number, number]> = {
  ttfb: [800, 1800],
  fcp: [1800, 3000],
  lcp: [2500, 4000],
  cls: [0.1, 0.25],
  tbt: [200, 600],
};

const METRICS: { key: keyof Vitals; label: string; unit: "ms" | "" | "kb" | "n" }[] = [
  { key: "ttfb", label: "TTFB", unit: "ms" },
  { key: "fcp", label: "FCP", unit: "ms" },
  { key: "lcp", label: "LCP", unit: "ms" },
  { key: "cls", label: "CLS", unit: "" },
  { key: "tbt", label: "TBT", unit: "ms" },
  { key: "domContentLoaded", label: "DOMContentLoaded", unit: "ms" },
  { key: "load", label: "Load", unit: "ms" },
  { key: "requestCount", label: "Requests", unit: "n" },
  { key: "transferBytes", label: "Transfer", unit: "kb" },
  { key: "domNodes", label: "DOM nodes", unit: "n" },
];

function formatMetric(v: number | undefined, unit: string) {
  if (v == null) return "–";
  if (unit === "ms") return v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${Math.round(v)} ms`;
  if (unit === "kb") return `${Math.round(v / 1024).toLocaleString()} KB`;
  if (unit === "") return v.toFixed(3);
  return Math.round(v).toLocaleString();
}

function metricColor(key: string, v: number | undefined) {
  const th = THRESHOLDS[key];
  if (!th || v == null) return undefined;
  return v <= th[0] ? success : v <= th[1] ? warning : danger;
}

const scoreColor = (s: number | null | undefined) => (s == null ? "#868E96" : s >= 90 ? success : s >= 50 ? warning : danger);

export function AnalyticsReportPage() {
  const { id = "" } = useParams();
  const t = useT();
  const { lang } = useLangStore();
  const res = useResource(() => getAnalyticsReport(id), [id], {
    intervalMs: 2500,
    shouldPoll: (d) => !d || isActiveStatus(d.report.status),
  });
  const report = res.data?.report;
  const pages = res.data?.pages ?? [];
  const [pageId, setPageId] = useState<string | null>(null);
  const [category, setCategory] = useState<IssueCategory | "">("");
  const [severity, setSeverity] = useState<AnalyticsIssue["severity"] | "">("");
  const page = pages.find((p) => p.id === pageId) ?? pages[0];
  const issues = useMemo(
    () =>
      (page?.issues ?? [])
        .filter((i) => (!category || i.category === category) && (!severity || i.severity === severity))
        .sort((a, b) => ["error", "warning", "info"].indexOf(a.severity) - ["error", "warning", "info"].indexOf(b.severity)),
    [page, category, severity],
  );
  const summary = report?.summary;

  return (
    <PageShell
      title={report?.url ?? t.manualTabs.analytics}
      subtitle={
        report && (
          <span className="flex flex-wrap items-center gap-2">
            {browserList(report.browsers)} · {formatDate(report.createdAt, lang)} · {formatDuration(report.durationMs)}
            <StatusBadge status={report.status} />
          </span>
        )
      }
    >
      <ErrorBanner message={res.error ?? report?.error} />
      {res.loading && !report ? (
        <Loading />
      ) : report ? (
        <div className="space-y-5">
          {isActiveStatus(report.status) && !pages.length && <Loading />}
          {summary && (
            <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-5">
              <Panel title={t.analytics.score}>
                <div className="text-5xl font-semibold text-center py-3" style={{ color: scoreColor(summary.score) }}>
                  {summary.score}
                </div>
                <p className="text-xs text-gray-400 text-center">
                  {summary.pages} {t.analytics.pages.toLowerCase()}
                </p>
              </Panel>
              <Panel title={t.analytics.issues}>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                  {CATEGORIES.filter((c) => summary.counts[c]).map((c) => {
                    const n = summary.counts[c];
                    return (
                      <button
                        key={c}
                        onClick={() => setCategory(category === c ? "" : c)}
                        className={`text-left rounded-xl border px-3 py-2 cursor-pointer ${category === c ? "border-blue-400 bg-blue-50" : "border-gray-100 hover:bg-gray-50"}`}
                      >
                        <div className="text-xs text-gray-500">{t.analytics.categories[c]}</div>
                        <div className="text-sm mt-0.5">
                          <span style={{ color: danger }}>{n.error}</span>
                          <span className="text-gray-300"> / </span>
                          <span style={{ color: warning }}>{n.warning}</span>
                          <span className="text-gray-300"> / </span>
                          <span className="text-gray-400">{n.info}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-gray-400 mt-3">
                  {t.analytics.targets}:{" "}
                  {Object.entries(summary.compatTargets)
                    .map(([b, v]) => `${BROWSER_LABEL[b as keyof typeof BROWSER_LABEL] ?? b} ${v}+`)
                    .join(", ")}
                </p>
              </Panel>
            </div>
          )}

          {pages.length > 1 && (
            <Panel title={t.analytics.pages} bodyClassName="">
              {pages.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPageId(p.id)}
                  className={`w-full text-left px-5 py-2.5 border-b border-gray-50 flex items-center gap-3 text-sm cursor-pointer ${
                    p.id === page?.id ? "bg-blue-50/60" : "hover:bg-gray-50"
                  }`}
                >
                  <span className="w-10 font-semibold" style={{ color: scoreColor(p.score) }}>{p.score ?? "–"}</span>
                  <span className="flex-1 truncate text-gray-700">{p.url}</span>
                  {p.httpStatus != null && <span className="text-xs text-gray-400">HTTP {p.httpStatus}</span>}
                  <span className="text-xs text-gray-400">{p.issues.length}</span>
                </button>
              ))}
            </Panel>
          )}

          {page && (
            <>
              <Panel title={`${t.analytics.vitals}${pages.length > 1 ? ` · ${page.url}` : ""}`} bodyClassName="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs text-gray-400 bg-gray-50">
                    <tr>
                      <th className="text-left px-5 py-2">{t.analytics.metric}</th>
                      {Object.keys(page.vitals).map((b) => (
                        <th key={b} className="text-left px-5 py-2">{BROWSER_LABEL[b as keyof typeof BROWSER_LABEL] ?? b}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {METRICS.map((m) => (
                      <tr key={m.key} className="border-t border-gray-50">
                        <td className="px-5 py-2 text-gray-600">{m.label}</td>
                        {Object.entries(page.vitals).map(([b, v]) => {
                          const val = v[m.key] as number | undefined;
                          return (
                            <td key={b} className="px-5 py-2 font-medium" style={{ color: metricColor(m.key, val) ?? "#343A40" }}>
                              {v.error && m.key === "ttfb" ? <span className="text-xs text-red-600 font-normal">{v.error}</span> : formatMetric(val, m.unit)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>

              <Panel
                title={`${t.analytics.issues} (${issues.length})`}
                bodyClassName=""
                right={
                  <div className="flex gap-2">
                    <select value={category} onChange={(e) => setCategory(e.target.value as IssueCategory | "")} className={`${inputCls} !py-1 !text-xs`}>
                      <option value="">{t.analytics.allCategories}</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{t.analytics.categories[c]}</option>
                      ))}
                    </select>
                    <select value={severity} onChange={(e) => setSeverity(e.target.value as AnalyticsIssue["severity"] | "")} className={`${inputCls} !py-1 !text-xs`}>
                      <option value="">{t.analytics.allSeverities}</option>
                      {(["error", "warning", "info"] as const).map((s) => (
                        <option key={s} value={s}>{t.analytics.severities[s]}</option>
                      ))}
                    </select>
                  </div>
                }
              >
                {issues.length === 0 ? (
                  <p className="px-5 py-8 text-sm text-gray-400 text-center">{t.analytics.noIssues}</p>
                ) : (
                  issues.slice(0, 500).map((i, idx) => (
                    <div key={idx} className="px-5 py-3 border-b border-gray-50 flex gap-3 text-sm">
                      <span
                        className="mt-1.5 w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: i.severity === "error" ? danger : i.severity === "warning" ? warning : "#ADB5BD" }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-gray-800 break-words">
                          {i.message}
                          {i.count && i.count > 1 ? <span className="text-xs text-gray-400"> ×{i.count}</span> : null}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5 break-all">
                          {t.analytics.categories[i.category]}
                          {i.feature && ` · ${i.feature}`}
                          {i.browsers?.length ? ` · ${i.browsers.join(", ")}` : ""}
                          {i.resource && ` · ${i.resource}${i.line ? `:${i.line}${i.column ? `:${i.column}` : ""}` : ""}`}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </Panel>
            </>
          )}
        </div>
      ) : null}
    </PageShell>
  );
}
