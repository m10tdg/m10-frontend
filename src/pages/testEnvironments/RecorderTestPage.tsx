// pages/testEnvironments/RecorderTestPage.tsx
// Test detail: record in a remote browser, edit steps and locators, run, export.
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowDown, ArrowUp, Circle, Code, Copy, Crosshair, Download, Eye, KeyRound, Pause, Play, Save, Square, Trash2, Undo2,
} from "lucide-react";
import {
  ASSERTION_TYPES, type BrowserName, type ExportLanguage, type LiveSession, type Locator, type Step, type Target, type TestDetail,
} from "@/entities/browseEmAll";
import { resolutions } from "@/entities/testEnvironments";
import {
  clearSessionState, closeLiveSession, deleteTest, duplicateTest, exportTest, getTest, listGrids, listLiveSessions, listRuns,
  runTest, startRecording, updateTest,
} from "@/features/browseEmAll/api";
import { isActiveStatus, useBrowserAvailability, useCanWrite, useResource } from "@/features/browseEmAll/hooks";
import { useRemoteSession } from "@/features/browseEmAll/useRemoteSession";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { useLangStore } from "@/shared/stores/langStore";
import { fmt } from "@/shared/config/translations/testEnvironments";
import { BrowserSelector } from "./components/BrowserSelector";
import { ConsolePanel, RemoteBrowser } from "./components/RemoteBrowser";
import { StatusBadge } from "./components/StatusBadge";
import { LocatorText } from "./components/shared";
import { Button, CopyButton, ErrorBanner, Field, Loading, Notice, PageShell, Panel } from "./components/ui";
import { BROWSER_LABEL, formatDate, formatDuration, inputCls, useT } from "./lib";

const EXPORT_LANGUAGES: { value: ExportLanguage; label: string }[] = [
  { value: "playwright-ts", label: "Playwright (TypeScript)" },
  { value: "selenium-js", label: "Selenium WebDriver (JavaScript)" },
  { value: "python", label: "Selenium (Python / pytest)" },
  { value: "java", label: "Selenium (Java / JUnit 5)" },
  { value: "csharp", label: "Selenium (C# / NUnit)" },
  { value: "ruby", label: "Selenium (Ruby / RSpec)" },
];

const isAssertion = (type: string) => type.startsWith("assert");
const TEXT_ASSERTIONS = new Set(["assertText", "assertValue", "assertUrl", "assertTitle"]);

function targetName(target?: Target): string {
  const fp = target?.fingerprint;
  const name = fp?.accessibleName || fp?.text || fp?.label || fp?.placeholder;
  if (name) return `"${String(name).slice(0, 60)}"`;
  const loc = target?.locators?.[0];
  return loc ? `${loc.kind}=${loc.value.slice(0, 60)}` : "";
}

function stepSummary(s: Step): string {
  const tgt = targetName(s.target);
  switch (s.type) {
    case "navigate":
      return `navigate ${s.value ?? ""}`;
    case "fill":
      return `fill ${tgt} ← "${(s.value ?? "").slice(0, 40)}"`;
    case "press":
      return `press ${s.value ?? ""}${tgt ? ` on ${tgt}` : ""}`;
    case "select":
      return `select "${s.value ?? ""}" in ${tgt}`;
    case "dialog":
      return `dialog ${s.value ?? ""}`;
    case "wait":
      return `wait ${s.value ?? ""} ms`;
    case "assertUrl":
    case "assertTitle":
      return `${s.type} ${s.expected?.match ?? "equals"} "${s.expected?.text ?? ""}"`;
    case "assertText":
    case "assertValue":
      return `${s.type} ${tgt} ${s.expected?.match ?? "equals"} "${(s.expected?.text ?? "").slice(0, 40)}"`;
    case "assertCount":
      return `${s.type} ${tgt} = ${s.expected?.count ?? "?"}`;
    case "assertChecked":
      return `${s.type} ${tgt} ${s.expected?.checked === false ? "(unchecked)" : ""}`;
    case "assertEnabled":
      return `${s.type} ${tgt} ${s.expected?.enabled === false ? "(disabled)" : ""}`;
    default:
      return `${s.type} ${tgt}`;
  }
}

export function RecorderTestPage() {
  const { id = "" } = useParams();
  const t = useT();
  const { lang } = useLangStore();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const test = useResource(() => getTest(id), [id]);
  const [recordSession, setRecordSession] = useState<LiveSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const tst = test.data;

  // Re-attach to a recording that is already running (e.g. after a page reload).
  useEffect(() => {
    if (!tst?.recording || recordSession) return;
    listLiveSessions()
      .then((list) => setRecordSession(list.find((s) => s.kind === "record" && s.testId === id && s.active) ?? null))
      .catch(() => undefined);
  }, [tst?.recording, recordSession, id]);

  const wrap = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const stopRecording = () =>
    wrap("stop", async () => {
      if (recordSession) await closeLiveSession(recordSession.id);
      setRecordSession(null);
      await test.reload();
    });

  return (
    <PageShell
      title={tst?.name ?? t.autoTabs.recorder}
      back="/admin/test-environments?tab=recorder"
      subtitle={
        tst && (
          <span className="flex flex-wrap items-center gap-2">
            <span className="break-all">{tst.startUrl}</span> · v{tst.version} · {tst.stepCount} {t.recorder.steps} · {tst.assertionCount}{" "}
            {t.recorder.assertions}
            {tst.lastStatus && <StatusBadge status={tst.lastStatus} />}
            {recordSession && <StatusBadge status="running" />}
          </span>
        )
      }
      actions={
        canWrite &&
        tst &&
        !recordSession && (
          <>
            <Button
              variant="secondary"
              icon={Copy}
              busy={busy === "dup"}
              onClick={() => wrap("dup", async () => navigate(`/admin/test-environments/recorder/${(await duplicateTest(id)).id}`))}
            >
              {t.actions.duplicate}
            </Button>
            <Button
              variant="danger"
              icon={Trash2}
              busy={busy === "del"}
              onClick={() =>
                window.confirm(t.recorder.deleteConfirm) &&
                wrap("del", async () => {
                  await deleteTest(id);
                  navigate("/admin/test-environments?tab=recorder");
                })
              }
            >
              {t.actions.delete}
            </Button>
          </>
        )
      }
    >
      <ErrorBanner message={test.error ?? error} onClose={() => setError(null)} />
      {test.loading && !tst ? (
        <Loading />
      ) : tst ? (
        recordSession ? (
          <RecordingView session={recordSession} canWrite={canWrite} stopping={busy === "stop"} onStop={stopRecording} />
        ) : (
          <div className="grid grid-cols-1 2xl:grid-cols-[1fr_440px] gap-5 items-start">
            <div className="space-y-5 min-w-0">
              {canWrite && <RecordForm test={tst} onStarted={setRecordSession} onError={setError} />}
              <StepEditor test={tst} canWrite={canWrite} onSaved={(next) => test.setData(next)} onError={setError} />
            </div>
            <div className="space-y-5 min-w-0">
              <RunsPanel test={tst} canWrite={canWrite} onError={setError} />
              {canWrite && <SessionStatePanel test={tst} onChange={() => test.reload()} onError={setError} lang={lang} />}
              <ExportPanel test={tst} />
            </div>
          </div>
        )
      ) : null}
    </PageShell>
  );
}

// ── Recording ────────────────────────────────────────────────────────────────

function RecordForm({ test, onStarted, onError }: { test: TestDetail; onStarted: (s: LiveSession) => void; onError: (e: string) => void }) {
  const t = useT();
  const availability = useBrowserAvailability();
  const [browser, setBrowser] = useState<string[]>(["chrome"]);
  const initialRes = test.viewport ? `${test.viewport.width}x${test.viewport.height}` : "1366x768";
  const [resolution, setResolution] = useState(initialRes);
  const [mode, setMode] = useState<"append" | "replace">("append");
  const [paused, setPaused] = useState(false);
  const [useState_, setUseState] = useState(test.useSessionState && test.hasSessionState);
  const [busy, setBusy] = useState(false);
  const resOptions = resolutions.some((r) => r.value === initialRes) ? resolutions : [{ value: initialRes, label: initialRes }, ...resolutions];

  const start = async () => {
    setBusy(true);
    try {
      onStarted(await startRecording(test.id, { browser: browser[0] as BrowserName, resolution, mode, paused, useSessionState: useState_ }));
    } catch (err) {
      onError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title={t.recorder.record}>
      <div className="flex flex-wrap gap-4 items-end">
        <Field label={t.fields.browser}>
          <BrowserSelector selected={browser} onChange={setBrowser} availability={availability} />
        </Field>
        <Field label={t.fields.resolution}>
          <select value={resolution} onChange={(e) => setResolution(e.target.value)} className={inputCls}>
            {resOptions.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </Field>
        {test.stepCount > 0 && (
          <Field label={t.recorder.recordMode}>
            <select value={mode} onChange={(e) => setMode(e.target.value as "append" | "replace")} className={inputCls}>
              <option value="append">{t.recorder.append}</option>
              <option value="replace">{t.recorder.replace}</option>
            </select>
          </Field>
        )}
        <div className="flex flex-col gap-1.5 text-sm text-gray-600 pb-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={paused} onChange={(e) => setPaused(e.target.checked)} /> {t.recorder.startPaused}
          </label>
          {test.hasSessionState && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={useState_} onChange={(e) => setUseState(e.target.checked)} /> {t.recorder.useSessionState}
            </label>
          )}
        </div>
        <Button icon={Circle} busy={busy} onClick={start} className="ml-auto">
          {t.recorder.record}
        </Button>
      </div>
    </Panel>
  );
}

function RecordingView({ session, canWrite, stopping, onStop }: { session: LiveSession; canWrite: boolean; stopping: boolean; onStop: () => void }) {
  const t = useT();
  const [steps, setSteps] = useState<Step[]>([]);
  const [picked, setPicked] = useState<Target | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [highlightInfo, setHighlightInfo] = useState<Record<string, string>>({});
  const remote = useRemoteSession(session.id, {
    onSteps: setSteps,
    onStep: (s) => setSteps((prev) => [...prev, s]),
    onStepUpdate: (stepId, patch) => setSteps((prev) => prev.map((s) => (s.id === stepId ? { ...s, ...patch } : s))),
    onStepRemove: (ids) => setSteps((prev) => prev.filter((s) => !ids.includes(s.id))),
    onPicked: setPicked,
    onStateSaved: (info) => setNotice(fmt(t.recorder.sessionSaved, info)),
    onHighlightResult: (r) => r.requestId && setHighlightInfo((p) => ({ ...p, [r.requestId!]: r.error ?? fmt(t.recorder.matches, { count: r.count ?? 0 }) })),
  });
  const mode = remote.mode ?? "paused";
  const setMode = (m: string) => remote.send({ t: "recorder", mode: mode === m && m !== "record" && m !== "paused" ? "record" : m });
  const selecting = mode === "pick" || mode.startsWith("assert");
  const hint = mode === "record" ? t.recorder.modeHint.record : mode === "paused" ? t.recorder.modeHint.paused : mode === "pick" ? t.recorder.modeHint.pick : t.recorder.modeHint.assert;
  const highlight = (loc: Locator, frames: string[] | undefined, key: string) =>
    remote.send({ t: "highlight", requestId: key, locator: loc, frames });

  const modeBtn = (m: string, label: string, Icon: React.ElementType) => (
    <button
      key={m}
      onClick={() => setMode(m)}
      disabled={!canWrite}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer border ${
        mode === m ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
      }`}
    >
      <Icon style={{ width: 13, height: 13 }} />
      {label}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3 flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-sm text-red-600 mr-2">
          <span className={`w-2.5 h-2.5 rounded-full ${mode === "record" ? "bg-red-500 animate-pulse" : "bg-gray-300"}`} />
          {t.recorder.recording}
        </span>
        {modeBtn("record", t.recorder.modes.record, Circle)}
        {modeBtn("paused", t.recorder.modes.paused, Pause)}
        {modeBtn("pick", t.recorder.modes.pick, Crosshair)}
        <span className="w-px h-6 bg-gray-200 mx-1" />
        <span className="text-xs text-gray-400">{t.recorder.assertMenu}:</span>
        {ASSERTION_TYPES.map((a) => modeBtn(a, t.recorder.assertTypes[a], Eye))}
        <span className="flex-1" />
        {canWrite && (
          <>
            <Button variant="secondary" small icon={KeyRound} onClick={() => remote.send({ t: "saveState" })}>
              {t.recorder.saveSession}
            </Button>
            <Button variant="danger" small icon={Square} busy={stopping} onClick={onStop}>
              {t.recorder.stopRecording}
            </Button>
          </>
        )}
      </div>
      <p className="text-xs text-gray-500 -mt-2 px-1">{hint}</p>
      {notice && <Notice tone="success">{notice}</Notice>}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-5 items-start">
        <RemoteBrowser remote={remote} readOnly={!canWrite} highlight={selecting} />
        <div className="space-y-4 min-w-0">
          {picked && (
            <Panel title={t.recorder.picked} right={<button className="text-xs text-gray-400 cursor-pointer" onClick={() => setPicked(null)}>✕</button>}>
              <LocatorList target={picked} onHighlight={(loc, i) => highlight(loc, picked.frames, `p${i}`)} info={(i) => highlightInfo[`p${i}`]} />
            </Panel>
          )}
          <Panel title={`${t.recorder.stepEditor} (${steps.length})`} bodyClassName="max-h-[60vh] overflow-auto">
            {steps.length === 0 ? (
              <p className="text-sm text-gray-400">{t.recorder.noSteps}</p>
            ) : (
              <ol className="space-y-1.5">
                {steps.map((s, i) => (
                  <li key={s.id} className="text-xs flex gap-2 items-start">
                    <span className="w-6 text-gray-400 shrink-0 text-right">{i + 1}.</span>
                    <span className={`break-all ${isAssertion(s.type) ? "text-green-700" : "text-gray-700"}`}>{stepSummary(s)}</span>
                    {s.target?.locators?.[0] && (
                      <button title={t.recorder.highlight} className="text-gray-300 hover:text-blue-500 cursor-pointer shrink-0" onClick={() => highlight(s.target!.locators[0], s.target!.frames, s.id)}>
                        <Eye style={{ width: 12, height: 12 }} />
                      </button>
                    )}
                    {highlightInfo[s.id] && <span className="text-gray-400 shrink-0">{highlightInfo[s.id]}</span>}
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          <ConsolePanel remote={remote} />
        </div>
      </div>
    </div>
  );
}

function LocatorList({ target, onHighlight, info, onPrimary, onRemove }: {
  target: Target;
  onHighlight?: (loc: Locator, index: number) => void;
  info?: (index: number) => string | undefined;
  onPrimary?: (index: number) => void;
  onRemove?: (index: number) => void;
}) {
  const t = useT();
  return (
    <div className="space-y-1.5">
      {target.frames?.length ? <p className="text-[11px] text-gray-400">{t.recorder.frames}: {target.frames.join(" › ")}</p> : null}
      {target.locators.map((loc, i) => (
        <div key={`${loc.kind}-${i}`} className={`flex items-start gap-2 rounded-lg px-2 py-1.5 ${i === 0 ? "bg-blue-50/60" : "bg-gray-50"}`}>
          <div className="flex-1 min-w-0">
            <LocatorText loc={loc} />
            {loc.matches != null && loc.matches !== 1 && <span className="ml-1 text-[11px] text-yellow-700">({fmt(t.recorder.matches, { count: loc.matches })})</span>}
            {info?.(i) && <span className="ml-1 text-[11px] text-gray-500">→ {info(i)}</span>}
          </div>
          {onHighlight && (
            <button title={t.recorder.highlight} className="text-gray-400 hover:text-blue-600 cursor-pointer" onClick={() => onHighlight(loc, i)}>
              <Eye style={{ width: 13, height: 13 }} />
            </button>
          )}
          {onPrimary && i > 0 && (
            <button title={t.recorder.makePrimary} className="text-gray-400 hover:text-blue-600 cursor-pointer" onClick={() => onPrimary(i)}>
              <ArrowUp style={{ width: 13, height: 13 }} />
            </button>
          )}
          {onRemove && target.locators.length > 1 && (
            <button title={t.actions.remove} className="text-gray-400 hover:text-red-600 cursor-pointer" onClick={() => onRemove(i)}>
              <Trash2 style={{ width: 13, height: 13 }} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Step editor ──────────────────────────────────────────────────────────────

function StepEditor({ test, canWrite, onSaved, onError }: {
  test: TestDetail;
  canWrite: boolean;
  onSaved: (t: TestDetail) => void;
  onError: (e: string) => void;
}) {
  const t = useT();
  const [steps, setSteps] = useState<Step[]>(test.steps);
  const [open, setOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => setSteps(test.steps), [test.steps]);
  const dirty = useMemo(() => JSON.stringify(steps) !== JSON.stringify(test.steps), [steps, test.steps]);

  const patch = (idx: number, p: Partial<Step>) => setSteps((prev) => prev.map((s, i) => (i === idx ? { ...s, ...p } : s)));
  const move = (idx: number, dir: -1 | 1) =>
    setSteps((prev) => {
      const next = [...prev];
      const j = idx + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });
  const setLocators = (idx: number, locs: Locator[]) => {
    const s = steps[idx];
    if (s.target) patch(idx, { target: { ...s.target, locators: locs } });
  };

  const save = async () => {
    setSaving(true);
    try {
      onSaved(await updateTest(test.id, { steps }));
    } catch (err) {
      onError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel
      title={`${t.recorder.stepEditor} (${steps.length})`}
      right={
        canWrite &&
        dirty && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-yellow-700">{t.recorder.unsaved}</span>
            <Button variant="ghost" small icon={Undo2} onClick={() => setSteps(test.steps)}>{t.actions.cancel}</Button>
            <Button small icon={Save} busy={saving} onClick={save}>{t.actions.save}</Button>
          </div>
        )
      }
      bodyClassName=""
    >
      {steps.length === 0 ? (
        <p className="px-5 py-8 text-sm text-gray-400 text-center">{t.recorder.noSteps}</p>
      ) : (
        steps.map((s, i) => {
          const expanded = open === s.id;
          return (
            <div key={s.id} className="border-b border-gray-50">
              <div className="flex items-center gap-2 px-5 py-2.5 hover:bg-gray-50 cursor-pointer" onClick={() => setOpen(expanded ? null : s.id)}>
                <span className="w-7 text-xs text-gray-400 shrink-0">{i + 1}.</span>
                <span className={`flex-1 min-w-0 text-sm break-all ${isAssertion(s.type) ? "text-green-700" : "text-gray-800"}`}>
                  {s.description || stepSummary(s)}
                  {s.optional && <span className="ml-2 text-[11px] text-gray-400">(optional)</span>}
                </span>
                {canWrite && (
                  <span className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button className="p-1 text-gray-300 hover:text-gray-700 cursor-pointer disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>
                      <ArrowUp style={{ width: 13, height: 13 }} />
                    </button>
                    <button className="p-1 text-gray-300 hover:text-gray-700 cursor-pointer disabled:opacity-30" disabled={i === steps.length - 1} onClick={() => move(i, 1)}>
                      <ArrowDown style={{ width: 13, height: 13 }} />
                    </button>
                    <button className="p-1 text-gray-300 hover:text-red-600 cursor-pointer" onClick={() => setSteps((p) => p.filter((x) => x.id !== s.id))}>
                      <Trash2 style={{ width: 13, height: 13 }} />
                    </button>
                  </span>
                )}
              </div>
              {expanded && (
                <div className="px-5 pb-4 pl-14 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field label={t.recorder.description}>
                      <input className={inputCls} disabled={!canWrite} value={s.description ?? ""} onChange={(e) => patch(i, { description: e.target.value || undefined })} />
                    </Field>
                    {!isAssertion(s.type) && s.value !== undefined && (
                      <Field label={t.recorder.value}>
                        <input className={inputCls} disabled={!canWrite} value={s.value} onChange={(e) => patch(i, { value: e.target.value })} />
                      </Field>
                    )}
                    {TEXT_ASSERTIONS.has(s.type) && (
                      <>
                        <Field label={t.recorder.expected}>
                          <input
                            className={inputCls}
                            disabled={!canWrite}
                            value={s.expected?.text ?? ""}
                            onChange={(e) => patch(i, { expected: { ...s.expected, text: e.target.value } })}
                          />
                        </Field>
                        <Field label={t.recorder.match}>
                          <select
                            className={inputCls}
                            disabled={!canWrite}
                            value={s.expected?.match ?? "equals"}
                            onChange={(e) => patch(i, { expected: { ...s.expected, match: e.target.value as "equals" | "contains" | "regex" } })}
                          >
                            <option value="equals">equals</option>
                            <option value="contains">contains</option>
                            <option value="regex">regex</option>
                          </select>
                        </Field>
                      </>
                    )}
                    {s.type === "assertCount" && (
                      <Field label={t.recorder.expected}>
                        <input
                          type="number"
                          min={0}
                          className={inputCls}
                          disabled={!canWrite}
                          value={s.expected?.count ?? 0}
                          onChange={(e) => patch(i, { expected: { ...s.expected, count: Number(e.target.value) } })}
                        />
                      </Field>
                    )}
                    {(s.type === "assertChecked" || s.type === "assertEnabled") && (
                      <Field label={t.recorder.expected}>
                        <select
                          className={inputCls}
                          disabled={!canWrite}
                          value={String((s.type === "assertChecked" ? s.expected?.checked : s.expected?.enabled) ?? true)}
                          onChange={(e) =>
                            patch(i, { expected: { ...s.expected, [s.type === "assertChecked" ? "checked" : "enabled"]: e.target.value === "true" } })
                          }
                        >
                          <option value="true">true</option>
                          <option value="false">false</option>
                        </select>
                      </Field>
                    )}
                    <Field label={t.recorder.timeout}>
                      <input
                        type="number"
                        min={500}
                        max={120000}
                        step={500}
                        placeholder="default"
                        className={inputCls}
                        disabled={!canWrite}
                        value={s.timeoutMs ?? ""}
                        onChange={(e) => patch(i, { timeoutMs: e.target.value ? Number(e.target.value) : undefined })}
                      />
                    </Field>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" disabled={!canWrite} checked={!!s.optional} onChange={(e) => patch(i, { optional: e.target.checked || undefined })} />
                    {t.recorder.optional}
                  </label>
                  {s.target && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1.5">{t.recorder.locators}</p>
                      <LocatorList
                        target={s.target}
                        onPrimary={canWrite ? (idx) => setLocators(i, [s.target!.locators[idx], ...s.target!.locators.filter((_, k) => k !== idx)]) : undefined}
                        onRemove={canWrite ? (idx) => setLocators(i, s.target!.locators.filter((_, k) => k !== idx)) : undefined}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </Panel>
  );
}

// ── Runs / session state / export ────────────────────────────────────────────

function RunsPanel({ test, canWrite, onError }: { test: TestDetail; canWrite: boolean; onError: (e: string) => void }) {
  const t = useT();
  const { lang } = useLangStore();
  const navigate = useNavigate();
  const availability = useBrowserAvailability();
  const grids = useResource(() => listGrids(), []);
  const runs = useResource(() => listRuns({ testId: test.id, limit: 20 }), [test.id], {
    intervalMs: 2500,
    shouldPoll: (d) => !!d?.some((r) => isActiveStatus(r.status)),
  });
  const [browsers, setBrowsers] = useState<string[]>(["chrome"]);
  const [engine, setEngine] = useState<string>("playwright");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const isGrid = engine !== "playwright";
      await runTest(test.id, { browsers: browsers as BrowserName[], engine: isGrid ? "grid" : "playwright", gridId: isGrid ? engine : undefined });
      await runs.reload();
    } catch (err) {
      onError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title={t.recorder.runs} bodyClassName="">
      {canWrite && (
        <div className="px-5 py-4 border-b border-gray-100 space-y-3">
          <Field label={t.recorder.runOn}>
            <BrowserSelector multi selected={browsers} onChange={setBrowsers} availability={engine === "playwright" ? availability : undefined} />
          </Field>
          <div className="flex gap-3 items-end">
            <Field label={t.fields.engine} className="flex-1">
              <select value={engine} onChange={(e) => setEngine(e.target.value)} className={inputCls}>
                <option value="playwright">Playwright (built-in browsers)</option>
                {grids.data?.map((g) => (
                  <option key={g.id} value={g.id} disabled={!g.status.reachable}>
                    Selenium Grid: {g.name}
                    {!g.status.reachable ? ` (${t.grid.unreachable})` : ""}
                  </option>
                ))}
              </select>
            </Field>
            <Button icon={Play} busy={busy} disabled={!browsers.length || test.stepCount === 0} onClick={run}>
              {t.actions.run}
            </Button>
          </div>
        </div>
      )}
      {!runs.data?.length ? (
        <p className="px-5 py-6 text-sm text-gray-400 text-center">{t.empty.runs}</p>
      ) : (
        runs.data.map((r) => (
          <button
            key={r.id}
            onClick={() => navigate(`/admin/test-environments/runs/${r.id}`)}
            className="w-full text-left px-5 py-3 border-b border-gray-50 hover:bg-gray-50 flex items-center gap-3 cursor-pointer"
          >
            <div className="flex-1 min-w-0">
              <div className="text-sm text-gray-800">
                {BROWSER_LABEL[r.browser]} · {r.engine === "grid" ? "Grid" : "Playwright"} · v{r.testVersion}
              </div>
              <div className="text-xs text-gray-400">
                {formatDate(r.createdAt, lang)} · {r.stepsDone}/{r.stepsTotal} · {formatDuration(r.durationMs)}
                {r.healedSteps > 0 && ` · ${r.healedSteps} healed`}
              </div>
            </div>
            <StatusBadge status={r.status} />
          </button>
        ))
      )}
    </Panel>
  );
}

function SessionStatePanel({ test, onChange, onError, lang }: { test: TestDetail; onChange: () => void; onError: (e: string) => void; lang: string }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      onChange();
    } catch (err) {
      onError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  if (!test.hasSessionState) return null;
  return (
    <Panel title={t.recorder.saveSession}>
      <div className="space-y-3 text-sm text-gray-600">
        <p className="text-xs text-gray-400">{formatDate(test.sessionStateSavedAt, lang)}</p>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" disabled={busy} checked={test.useSessionState} onChange={(e) => act(() => updateTest(test.id, { useSessionState: e.target.checked }))} />
          {t.recorder.sessionStateOn}
        </label>
        <Button variant="danger" small icon={Trash2} busy={busy} onClick={() => act(() => clearSessionState(test.id))}>
          {t.recorder.clearSession}
        </Button>
      </div>
    </Panel>
  );
}

function ExportPanel({ test }: { test: TestDetail }) {
  const t = useT();
  const [language, setLanguage] = useState<ExportLanguage>("playwright-ts");
  const res = useResource(() => exportTest(test.id, language), [test.id, test.version, language]);
  const download = () => {
    if (!res.data) return;
    const url = URL.createObjectURL(new Blob([res.data.code], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = res.data.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Code style={{ width: 14, height: 14 }} /> {t.recorder.export}
        </span>
      }
    >
      <div className="space-y-3">
        <div className="flex gap-2 items-center">
          <select value={language} onChange={(e) => setLanguage(e.target.value as ExportLanguage)} className={inputCls}>
            {EXPORT_LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
          {res.data && <CopyButton value={res.data.code} />}
          <Button variant="secondary" small icon={Download} disabled={!res.data} onClick={download}>
            {t.actions.download}
          </Button>
        </div>
        {res.error && <p className="text-xs text-red-600">{res.error}</p>}
        {res.data && (
          <>
            <p className="text-xs text-gray-400 font-mono">{res.data.fileName}</p>
            <pre className="text-[11px] leading-relaxed bg-gray-900 text-gray-100 rounded-xl p-4 overflow-auto max-h-[420px]">{res.data.code}</pre>
          </>
        )}
      </div>
    </Panel>
  );
}
