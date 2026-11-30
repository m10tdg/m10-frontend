// pages/testEnvironments/ComparePage.tsx
import { useState } from "react";
import { useParams } from "react-router-dom";
import { Aperture, Power } from "lucide-react";
import type { CompareSnapshot, LiveSession } from "@/entities/browseEmAll";
import { artifactUrl, closeComparison, getComparison, snapshotComparison } from "@/features/browseEmAll/api";
import { useCanWrite, useResource } from "@/features/browseEmAll/hooks";
import { useRemoteSession } from "@/features/browseEmAll/useRemoteSession";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { useLangStore } from "@/shared/stores/langStore";
import { RemoteBrowser } from "./components/RemoteBrowser";
import { StatusBadge } from "./components/StatusBadge";
import { Shot } from "./components/shared";
import { Button, ErrorBanner, Loading, Notice, PageShell, Panel } from "./components/ui";
import { BROWSER_LABEL, browserList, formatDate, pct, useT } from "./lib";

function CompareBrowser({ session, sync, readOnly }: { session: LiveSession; sync: boolean; readOnly: boolean }) {
  const remote = useRemoteSession(session.active ? session.id : null);
  if (!session.active) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-500">
        <b className="text-gray-700">{BROWSER_LABEL[session.browser]}</b> · {session.error ?? <StatusBadge status={session.status} />}
      </div>
    );
  }
  return <RemoteBrowser remote={remote} sync={sync} readOnly={readOnly} label={<b>{BROWSER_LABEL[session.browser]}</b>} maxHeight="60vh" />;
}

export function ComparePage() {
  const { id = "" } = useParams();
  const t = useT();
  const { lang } = useLangStore();
  const canWrite = useCanWrite();
  const group = useResource(() => getComparison(id), [id]);
  const g = group.data;
  const [sync, setSync] = useState(true);
  const [busy, setBusy] = useState<"snap" | "end" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<CompareSnapshot | null>(null);
  const snap = snapshot ?? g?.snapshot ?? null;

  const act = async (kind: "snap" | "end") => {
    setBusy(kind);
    setError(null);
    try {
      if (kind === "snap") setSnapshot(await snapshotComparison(id));
      else {
        await closeComparison(id);
        await group.reload();
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const running = g?.sessions.filter((s) => s.active) ?? [];
  const cols = running.length >= 3 ? "xl:grid-cols-3" : "xl:grid-cols-2";

  return (
    <PageShell
      title={g?.url ?? t.manualTabs.compare}
      subtitle={
        g && (
          <span className="flex flex-wrap items-center gap-2">
            {browserList(g.browsers)} · {g.resolution} · {formatDate(g.createdAt, lang)}
            <StatusBadge status={g.active ? "running" : g.status} />
          </span>
        )
      }
      actions={
        g?.active &&
        canWrite && (
          <>
            <label className="flex items-center gap-2 text-sm text-gray-600 mr-2 cursor-pointer" title={t.live.syncHint}>
              <input type="checkbox" checked={sync} onChange={(e) => setSync(e.target.checked)} />
              {t.live.sync}
            </label>
            <Button icon={Aperture} busy={busy === "snap"} disabled={running.length < 2} onClick={() => act("snap")}>
              {t.actions.snapshot}
            </Button>
            <Button variant="danger" icon={Power} busy={busy === "end"} onClick={() => act("end")}>
              {t.actions.endAll}
            </Button>
          </>
        )
      }
    >
      <ErrorBanner message={group.error ?? error} onClose={() => setError(null)} />
      {group.loading && !g ? (
        <Loading />
      ) : g ? (
        <div className="space-y-6">
          {g.active ? (
            <div className={`grid grid-cols-1 ${cols} gap-4`}>
              {g.sessions.map((s) => (
                <CompareBrowser key={s.id} session={s} sync={sync} readOnly={!canWrite} />
              ))}
            </div>
          ) : (
            !snap && <Notice>{t.live.ended}</Notice>
          )}
          {snap && <SnapshotView snapshot={snap} />}
        </div>
      ) : null}
    </PageShell>
  );
}

function SnapshotView({ snapshot }: { snapshot: CompareSnapshot }) {
  const t = useT();
  const { lang } = useLangStore();
  const [view, setView] = useState<Record<string, "image" | "diff">>({});
  return (
    <Panel title={`${t.compare.snapshotTaken} · ${formatDate(snapshot.takenAt, lang)}`} bodyClassName="p-5 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {snapshot.browsers.map((b) => {
          const isRef = b.browser === snapshot.reference;
          const mode = view[b.browser] ?? "image";
          return (
            <div key={b.browser} className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-gray-800">
                  {BROWSER_LABEL[b.browser]} {isRef && <span className="text-xs text-gray-400">({t.compare.reference})</span>}
                </span>
                {!isRef && b.mismatchPct != null && (
                  <span className={`text-xs ${b.mismatchPct > 1 ? "text-red-600" : "text-green-600"}`}>
                    {pct(b.mismatchPct)} {t.compare.mismatch}
                  </span>
                )}
              </div>
              {b.error ? (
                <Notice tone="warning">{b.error}</Notice>
              ) : (
                <>
                  {!isRef && b.diffUrl && (
                    <div className="flex gap-1 text-xs">
                      {(["image", "diff"] as const).map((m) => (
                        <button
                          key={m}
                          onClick={() => setView((v) => ({ ...v, [b.browser]: m }))}
                          className={`px-2 py-1 rounded-md cursor-pointer ${mode === m ? "bg-blue-50 text-blue-700" : "text-gray-500 hover:bg-gray-50"}`}
                        >
                          {m === "image" ? t.compare.screenshot : t.compare.diff}
                        </button>
                      ))}
                    </div>
                  )}
                  <Shot src={artifactUrl(mode === "diff" ? b.diffUrl : b.imageUrl)} />
                </>
              )}
            </div>
          );
        })}
      </div>

      {snapshot.browsers
        .filter((b) => b.browser !== snapshot.reference && !b.error)
        .map((b) => (
          <div key={b.browser}>
            <h3 className="text-sm text-gray-700 mb-2">
              {t.compare.layoutDiffs}: {BROWSER_LABEL[b.browser]} vs {BROWSER_LABEL[snapshot.reference as keyof typeof BROWSER_LABEL] ?? snapshot.reference}
            </h3>
            {!b.layoutDiffs?.length ? (
              <p className="text-xs text-gray-400">{t.compare.noLayoutDiffs}</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 text-gray-400">
                    <tr>
                      <th className="text-left px-3 py-2">{t.compare.element}</th>
                      <th className="text-left px-3 py-2">{t.compare.change}</th>
                      <th className="text-left px-3 py-2">{t.compare.reference}</th>
                      <th className="text-left px-3 py-2">{BROWSER_LABEL[b.browser]}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {b.layoutDiffs.slice(0, 100).map((d, i) => (
                      <tr key={i} className="border-t border-gray-50">
                        <td className="px-3 py-2 max-w-[380px]">
                          <div className="font-mono text-gray-700 truncate" title={d.path}>{d.path}</div>
                          {d.text && <div className="text-gray-400 truncate">“{d.text}”</div>}
                        </td>
                        <td className="px-3 py-2 text-gray-700">{t.compare.kinds[d.kind]} {d.magnitude ? `(${Math.round(d.magnitude)}px)` : ""}</td>
                        <td className="px-3 py-2 font-mono text-gray-500">{d.reference ? `${d.reference.x},${d.reference.y} ${d.reference.width}×${d.reference.height}` : "–"}</td>
                        <td className="px-3 py-2 font-mono text-gray-500">{d.actual ? `${d.actual.x},${d.actual.y} ${d.actual.width}×${d.actual.height}` : "–"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
    </Panel>
  );
}
