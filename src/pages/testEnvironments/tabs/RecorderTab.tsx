// pages/testEnvironments/tabs/RecorderTab.tsx
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Circle, Layers, Play, Plus, Puzzle, Settings2, Trash2, Upload } from "lucide-react";
import type { BeaSettings, BrowserName } from "@/entities/browseEmAll";
import {
  createSuite, createTest, deleteSuite, getSelectorHealth, getSettings, importChromeRecording, listGrids, listRuns, listSuites, listTests,
  runSuite, saveSettings, serviceOrigin,
} from "@/features/browseEmAll/api";
import { isActiveStatus, useCanWrite, useResource } from "@/features/browseEmAll/hooks";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { useLangStore } from "@/shared/stores/langStore";
import { useUserStore } from "@/shared/stores/user-store";
import { fmt } from "@/shared/config/translations/testEnvironments";
import { BrowserSelector } from "../components/BrowserSelector";
import { StatusBadge } from "../components/StatusBadge";
import { Button, CopyButton, Empty, ErrorBanner, Field, Loading, Notice, Panel } from "../components/ui";
import { BROWSER_LABEL, formatDate, formatDuration, inputCls, useT } from "../lib";

const BASE = "/admin/test-environments";

export function RecorderTab() {
  const t = useT();
  const { lang } = useLangStore();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const role = useUserStore((s) => s.currentUser?.role);
  const tests = useResource(listTests, [], { intervalMs: 15_000 });
  const runs = useResource(() => listRuns({ limit: 15 }), [], { intervalMs: 4000, shouldPoll: (d) => !!d?.some((r) => isActiveStatus(r.status)) });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [startUrl, setStartUrl] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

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

  const onImport = (file: File) =>
    wrap("import", async () => {
      const text = await file.text();
      const res = await importChromeRecording(text, undefined);
      setNotice(
        `${fmt(t.recorder.importDone, { name: res.test.name })}${res.warnings.length ? ` ${t.recorder.importWarnings}: ${res.warnings.join(" · ")}` : ""}`,
      );
      await tests.reload();
    });

  return (
    <div className="space-y-5">
      <ErrorBanner message={error} onClose={() => setError(null)} />
      {notice && <Notice tone="success">{notice}</Notice>}

      {canWrite && (
        <div className="flex flex-wrap justify-end gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void onImport(f);
            }}
          />
          <Button variant="secondary" icon={Upload} busy={busy === "import"} onClick={() => fileRef.current?.click()}>
            {t.actions.importRecording}
          </Button>
          <Button icon={Plus} onClick={() => setCreating(!creating)}>
            {t.actions.newRecording}
          </Button>
        </div>
      )}

      {creating && (
        <Panel title={t.recorder.newTestTitle}>
          <form
            className="flex flex-wrap gap-4 items-end"
            onSubmit={(e) => {
              e.preventDefault();
              void wrap("create", async () => {
                const url = /^https?:\/\//i.test(startUrl.trim()) ? startUrl.trim() : `https://${startUrl.trim()}`;
                const test = await createTest({ name: name.trim(), startUrl: url });
                navigate(`${BASE}/recorder/${test.id}`);
              });
            }}
          >
            <Field label={t.fields.name} className="w-64">
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required maxLength={120} />
            </Field>
            <Field label={t.fields.startUrl} className="flex-1 min-w-[260px]">
              <input value={startUrl} onChange={(e) => setStartUrl(e.target.value)} className={inputCls} placeholder="https://..." required />
            </Field>
            <Button type="submit" icon={Circle} busy={busy === "create"} disabled={!name.trim() || !startUrl.trim()}>
              {t.actions.create}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setCreating(false)}>
              {t.actions.cancel}
            </Button>
          </form>
        </Panel>
      )}

      <div className="grid grid-cols-1 2xl:grid-cols-[1fr_420px] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          <Panel
            title={t.panels.recordedTests}
            bodyClassName=""
            right={<span className="px-2 py-0.5 rounded-full text-xs text-white bg-green-500">{tests.data?.length ?? 0}</span>}
          >
            {tests.loading && !tests.data ? (
              <Loading />
            ) : !tests.data?.length ? (
              <Empty>{tests.error ?? t.empty.tests}</Empty>
            ) : (
              tests.data.map((s) => (
                <div
                  key={s.id}
                  onClick={() => navigate(`${BASE}/recorder/${s.id}`)}
                  className="px-5 py-4 border-b border-gray-50 hover:bg-gray-50 transition-colors flex items-center gap-4 cursor-pointer"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 truncate">{s.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {s.stepCount} {t.recorder.steps} · {s.assertionCount} {t.recorder.assertions} · {t.recorder.lastRun}:{" "}
                      {s.lastRunAt ? formatDate(s.lastRunAt, lang) : t.recorder.never} · {s.startUrl}
                    </p>
                  </div>
                  {s.recording ? <StatusBadge status="running" /> : s.lastStatus && <StatusBadge status={s.lastStatus} />}
                </div>
              ))
            )}
          </Panel>

          <SuitesPanel tests={tests.data ?? []} canWrite={canWrite} onError={setError} />

          <Panel title={t.panels.recentRuns} bodyClassName="">
            {!runs.data?.length ? (
              <Empty>{t.empty.runs}</Empty>
            ) : (
              runs.data.map((r) => (
                <div
                  key={r.id}
                  onClick={() => navigate(`${BASE}/runs/${r.id}`)}
                  className="px-5 py-3 border-b border-gray-50 hover:bg-gray-50 flex items-center gap-3 cursor-pointer"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 truncate">{r.testName}</p>
                    <p className="text-xs text-gray-400">
                      {BROWSER_LABEL[r.browser]} · {r.engine === "grid" ? "Grid" : "Playwright"} · {formatDate(r.createdAt, lang)} · {formatDuration(r.durationMs)}
                      {r.healedSteps > 0 && ` · ${r.healedSteps} healed`}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))
            )}
          </Panel>
        </div>

        <div className="space-y-5 min-w-0">
          <HealthPanel />
          {canWrite && <ExtensionPanel />}
          {(role === "admin" || role === "test_engineer") && <SettingsPanel onError={setError} />}
        </div>
      </div>
    </div>
  );
}

function SuitesPanel({ tests, canWrite, onError }: { tests: { id: string; name: string }[]; canWrite: boolean; onError: (e: string) => void }) {
  const t = useT();
  const navigate = useNavigate();
  const suites = useResource(listSuites, []);
  const grids = useResource(listGrids, []);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [browsers, setBrowsers] = useState<string[]>(["chrome"]);
  const [engine, setEngine] = useState("playwright");
  const [busy, setBusy] = useState<string | null>(null);

  const wrap = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } catch (err) {
      onError(getApiErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Layers style={{ width: 14, height: 14 }} /> {t.panels.suites}
        </span>
      }
      bodyClassName=""
      right={
        canWrite && (
          <div className="flex items-center gap-2">
            <select value={engine} onChange={(e) => setEngine(e.target.value)} className={`${inputCls} !py-1 !text-xs w-44`} title={t.fields.engine}>
              <option value="playwright">Playwright</option>
              {grids.data?.map((g) => (
                <option key={g.id} value={g.id}>Grid: {g.name}</option>
              ))}
            </select>
            <Button small variant="secondary" icon={Plus} onClick={() => setCreating(!creating)}>
              {t.recorder.newSuite}
            </Button>
          </div>
        )
      }
    >
      {creating && (
        <form
          className="px-5 py-4 border-b border-gray-100 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void wrap("create", async () => {
              await createSuite({ name: name.trim(), testIds: selected, browsers: browsers as BrowserName[] });
              setCreating(false);
              setName("");
              setSelected([]);
              await suites.reload();
            });
          }}
        >
          <Field label={t.recorder.suiteName}>
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required />
          </Field>
          <Field label={t.recorder.suiteTests}>
            <div className="max-h-40 overflow-auto rounded-lg border border-gray-100 p-2 space-y-1">
              {tests.map((x) => (
                <label key={x.id} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected.includes(x.id)}
                    onChange={(e) => setSelected(e.target.checked ? [...selected, x.id] : selected.filter((v) => v !== x.id))}
                  />
                  {x.name}
                </label>
              ))}
            </div>
          </Field>
          <Field label={t.fields.browsers}>
            <BrowserSelector multi selected={browsers} onChange={setBrowsers} />
          </Field>
          <Button type="submit" small busy={busy === "create"} disabled={!name.trim() || !selected.length || !browsers.length}>
            {t.actions.create}
          </Button>
        </form>
      )}
      {!suites.data?.length ? (
        <Empty>{t.empty.suites}</Empty>
      ) : (
        suites.data.map((s) => (
          <div key={s.id} className="px-5 py-3 border-b border-gray-50 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-800">{s.name}</p>
              <p className="text-xs text-gray-400">
                {s.testIds.length} tests · {s.browsers.map((b) => BROWSER_LABEL[b]).join(", ")}
              </p>
            </div>
            {canWrite && (
              <>
                <Button
                  small
                  icon={Play}
                  busy={busy === s.id}
                  onClick={() =>
                    wrap(s.id, async () => {
                      const res = await runSuite(s.id, engine === "playwright" ? { engine: "playwright" } : { engine: "grid", gridId: engine });
                      if (res.runs.length === 1) navigate(`${BASE}/runs/${res.runs[0].id}`);
                    })
                  }
                >
                  {t.actions.run}
                </Button>
                <button
                  className="p-1.5 text-gray-300 hover:text-red-600 cursor-pointer"
                  onClick={() =>
                    wrap(`d${s.id}`, async () => {
                      await deleteSuite(s.id);
                      await suites.reload();
                    })
                  }
                >
                  <Trash2 style={{ width: 14, height: 14 }} />
                </button>
              </>
            )}
          </div>
        ))
      )}
    </Panel>
  );
}

function HealthPanel() {
  const t = useT();
  const health = useResource(getSelectorHealth, []);
  const h = health.data;
  const rate = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v * 100)}%`);
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Activity style={{ width: 14, height: 14 }} /> {t.panels.health}
        </span>
      }
    >
      {!h ? (
        <Loading />
      ) : h.runs === 0 ? (
        <p className="text-sm text-gray-400">{t.empty.health}</p>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              [t.recorder.passRate, rate(h.passRate)],
              [t.recorder.strictPassRate, rate(h.strictPassRate)],
              [t.recorder.flakyRate, rate(h.flakyRate)],
            ].map(([label, v]) => (
              <div key={label} className="rounded-xl bg-gray-50 px-2 py-2">
                <div className="text-lg text-gray-800">{v}</div>
                <div className="text-[11px] text-gray-500 leading-tight">{label}</div>
              </div>
            ))}
          </div>
          {Object.keys(h.byLocatorKind).length > 0 && (
            <div>
              <p className="text-xs text-gray-500 mb-1.5">{t.recorder.byKind}</p>
              <table className="w-full text-xs">
                <thead className="text-gray-400">
                  <tr>
                    <th className="text-left py-1"></th>
                    <th className="text-right">{t.recorder.primary}</th>
                    <th className="text-right">{t.recorder.backup}</th>
                    <th className="text-right">{t.recorder.similarity}</th>
                    <th className="text-right">{t.recorder.failed}</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(h.byLocatorKind).map(([kind, c]) => (
                    <tr key={kind} className="border-t border-gray-50">
                      <td className="py-1 font-mono text-blue-600">{kind}</td>
                      <td className="text-right">{c.primary}</td>
                      <td className="text-right">{c.backup}</td>
                      <td className="text-right">{c.similarity}</td>
                      <td className="text-right text-red-600">{c.failed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {Object.keys(h.failureClasses).length > 0 && (
            <div>
              <p className="text-xs text-gray-500 mb-1">{t.recorder.failureClasses}</p>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(h.failureClasses).map(([k, n]) => (
                  <span key={k} className="text-xs rounded-full bg-red-50 text-red-700 px-2 py-0.5">
                    {t.run.failureClasses[k as keyof typeof t.run.failureClasses] ?? k}: {n}
                  </span>
                ))}
              </div>
            </div>
          )}
          {h.fragileSteps.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 mb-1">{t.recorder.fragile}</p>
              {h.fragileSteps.slice(0, 6).map((f) => (
                <div key={`${f.test}-${f.step}`} className="flex justify-between text-xs py-0.5">
                  <span className="truncate text-gray-700">
                    {f.test} #{f.step}
                  </span>
                  <span className="text-gray-400 shrink-0 ml-2">
                    {f.healed} healed · {f.failed} failed
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

function ExtensionPanel() {
  const t = useT();
  const token = useUserStore((s) => s.token) ?? "";
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Puzzle style={{ width: 14, height: 14 }} /> {t.panels.extension}
        </span>
      }
    >
      <div className="space-y-3 text-sm">
        <p className="text-xs text-gray-500">{t.recorder.extensionHint}</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 w-24 shrink-0">{t.recorder.serviceUrl}</span>
          <code className="flex-1 truncate text-xs bg-gray-50 rounded px-2 py-1">{serviceOrigin()}</code>
          <CopyButton value={serviceOrigin()} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 w-24 shrink-0">{t.recorder.token}</span>
          <code className="flex-1 truncate text-xs bg-gray-50 rounded px-2 py-1">••••••••{token.slice(-6)}</code>
          <CopyButton value={token} />
        </div>
      </div>
    </Panel>
  );
}

function SettingsPanel({ onError }: { onError: (e: string) => void }) {
  const t = useT();
  const res = useResource(getSettings, []);
  const [draft, setDraft] = useState<BeaSettings | null>(null);
  const [attrs, setAttrs] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const s = draft ?? res.data?.settings;
  if (!s) return null;
  const setHealing = (p: Partial<BeaSettings["healing"]>) => setDraft({ ...s, healing: { ...s.healing, ...p } });
  const setRun = (p: Partial<BeaSettings["run"]>) => setDraft({ ...s, run: { ...s.run, ...p } });
  const attrText = attrs ?? s.testIdAttributes.join(", ");

  const save = async () => {
    setSaving(true);
    try {
      const testIdAttributes = attrText.split(",").map((a) => a.trim()).filter(Boolean);
      const next = await saveSettings({ healing: s.healing, run: s.run, testIdAttributes });
      res.setData({ settings: next, defaults: res.data!.defaults });
      setDraft(null);
      setAttrs(null);
    } catch (err) {
      onError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const dirty = draft !== null || attrs !== null;
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Settings2 style={{ width: 14, height: 14 }} /> {t.recorder.settings}
        </span>
      }
      right={dirty && <Button small busy={saving} onClick={save}>{t.actions.save}</Button>}
    >
      <div className="space-y-3 text-sm">
        <label className="flex items-center gap-2 text-gray-700 cursor-pointer">
          <input type="checkbox" checked={s.healing.enabled} onChange={(e) => setHealing({ enabled: e.target.checked })} />
          {t.recorder.healingEnabled}
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t.recorder.minScore}>
            <input type="number" min={0.5} max={1} step={0.01} value={s.healing.minScore} onChange={(e) => setHealing({ minScore: Number(e.target.value) })} className={inputCls} />
          </Field>
          <Field label={t.recorder.minMargin}>
            <input type="number" min={0} max={0.5} step={0.01} value={s.healing.minMargin} onChange={(e) => setHealing({ minMargin: Number(e.target.value) })} className={inputCls} />
          </Field>
          <Field label={t.recorder.retries}>
            <input type="number" min={0} max={3} value={s.run.retries} onChange={(e) => setRun({ retries: Number(e.target.value) })} className={inputCls} />
          </Field>
          <Field label={`${t.recorder.timeout}`}>
            <input type="number" min={1000} max={60000} step={500} value={s.run.stepTimeoutMs} onChange={(e) => setRun({ stepTimeoutMs: Number(e.target.value) })} className={inputCls} />
          </Field>
        </div>
        <Field label={t.recorder.testIdAttrs}>
          <input value={attrText} onChange={(e) => setAttrs(e.target.value)} placeholder="data-e2e, data-automation-id" className={inputCls} />
        </Field>
      </div>
    </Panel>
  );
}
