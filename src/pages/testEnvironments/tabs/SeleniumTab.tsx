// pages/testEnvironments/tabs/SeleniumTab.tsx
import { useState } from "react";
import { Plus, RefreshCw, Server, Trash2 } from "lucide-react";
import type { Grid } from "@/entities/browseEmAll";
import { addGrid, drainGridNode, killGridSession, listGrids, removeGrid } from "@/features/browseEmAll/api";
import { useIsAdmin, useResource } from "@/features/browseEmAll/hooks";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { danger, primary, success, warning } from "@/shared/styles/colors";
import { StatusBadge } from "../components/StatusBadge";
import { Button, Empty, ErrorBanner, Field, Loading, Panel } from "../components/ui";
import { formatDuration, inputCls, useT } from "../lib";

export function SeleniumTab() {
  const t = useT();
  const isAdmin = useIsAdmin();
  const grids = useResource(listGrids, [], { intervalMs: 5000 });
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", url: "", registrationSecret: "" });
  const [busy, setBusy] = useState<string | null>(null);

  const wrap = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
      await grids.reload();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const all = grids.data ?? [];
  const totals = all.reduce(
    (acc, g) => {
      acc.nodes += g.status.nodeCount;
      acc.up += g.status.nodes.filter((n) => n.status === "UP").length;
      acc.sessions += g.status.sessionCount;
      acc.queue += g.status.queueSize;
      return acc;
    },
    { nodes: 0, up: 0, sessions: 0, queue: 0 },
  );

  return (
    <div className="space-y-5">
      <ErrorBanner message={grids.error ?? error} onClose={() => setError(null)} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.grid.nodes, value: totals.nodes, color: primary },
          { label: t.grid.up, value: totals.up, color: success },
          { label: t.grid.sessions, value: totals.sessions, color: warning },
          { label: t.grid.queue, value: totals.queue, color: totals.queue ? danger : "#868E96" },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-gray-100 p-4 bg-white">
            <p className="text-xs text-gray-500 mb-1">{item.label}</p>
            <p className="text-2xl font-semibold" style={{ color: item.color }}>{item.value}</p>
          </div>
        ))}
      </div>

      {isAdmin && (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" icon={RefreshCw} onClick={() => grids.reload()}>{t.refresh}</Button>
          <Button icon={Plus} onClick={() => setAdding(!adding)}>{t.panels.addGrid}</Button>
        </div>
      )}

      {adding && (
        <Panel title={t.panels.addGrid}>
          <form
            className="flex flex-wrap gap-4 items-end"
            onSubmit={(e) => {
              e.preventDefault();
              void wrap("add", async () => {
                await addGrid({ name: form.name.trim(), url: form.url.trim(), registrationSecret: form.registrationSecret || undefined });
                setAdding(false);
                setForm({ name: "", url: "", registrationSecret: "" });
              });
            }}
          >
            <Field label={t.fields.name} className="w-52">
              <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="URL" className="flex-1 min-w-[240px]">
              <input className={inputCls} value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="http://grid-host:4444" required />
            </Field>
            <Field label={t.grid.secret} className="w-64">
              <input type="password" className={inputCls} value={form.registrationSecret} onChange={(e) => setForm({ ...form, registrationSecret: e.target.value })} />
            </Field>
            <Button type="submit" busy={busy === "add"}>{t.actions.add}</Button>
          </form>
        </Panel>
      )}

      {grids.loading && !grids.data ? (
        <Loading />
      ) : !all.length ? (
        <Panel><Empty>{t.empty.grids}</Empty></Panel>
      ) : (
        all.map((g) => <GridCard key={g.id} grid={g} isAdmin={isAdmin} busy={busy} wrap={wrap} />)
      )}
    </div>
  );
}

function GridCard({ grid, isAdmin, busy, wrap }: {
  grid: Grid;
  isAdmin: boolean;
  busy: string | null;
  wrap: (key: string, fn: () => Promise<unknown>) => Promise<void>;
}) {
  const t = useT();
  const st = grid.status;
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <Server style={{ width: 14, height: 14 }} />
          {grid.name}
          <span className="text-xs text-gray-400 font-mono">{grid.url}</span>
          {grid.shared && <span className="text-[11px] rounded-full bg-gray-100 text-gray-500 px-2 py-0.5">{t.grid.shared}</span>}
        </span>
      }
      right={
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {st.reachable ? (
            <span>
              v{st.version} · {t.grid.slots} {st.sessionCount}/{st.totalSlots} · {t.grid.queue} {st.queueSize}
            </span>
          ) : (
            <span className="text-red-600">{t.grid.unreachable}{st.error ? `: ${st.error}` : ""}</span>
          )}
          {isAdmin && !grid.shared && (
            <button
              className="text-gray-300 hover:text-red-600 cursor-pointer"
              title={t.actions.remove}
              onClick={() => window.confirm(t.grid.removeConfirm) && void wrap(`rm${grid.id}`, () => removeGrid(grid.id))}
            >
              <Trash2 style={{ width: 14, height: 14 }} />
            </button>
          )}
        </div>
      }
      bodyClassName=""
    >
      {st.reachable && (
        <>
          <div className="px-5 pt-3 pb-1 text-xs text-gray-400">{t.panels.gridNodes}</div>
          {!st.nodes.length ? (
            <Empty>{t.empty.nodes}</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-gray-400">
                    <th className="px-5 py-2 text-left">{t.grid.node}</th>
                    <th className="px-5 py-2 text-left">{t.grid.browsers}</th>
                    <th className="px-5 py-2 text-left">{t.grid.os}</th>
                    <th className="px-5 py-2 text-left">{t.grid.sessions}</th>
                    <th className="px-5 py-2 text-left">{t.grid.status}</th>
                    {isAdmin && grid.canDrain && <th />}
                  </tr>
                </thead>
                <tbody>
                  {st.nodes.map((n) => (
                    <tr key={n.id} className="border-b border-gray-50">
                      <td className="px-5 py-3 text-gray-800 font-mono text-xs">{n.uri}</td>
                      <td className="px-5 py-3 text-gray-600">{n.browsers.map((b) => `${b.name} ${b.version ?? ""}`.trim()).join(", ")}</td>
                      <td className="px-5 py-3 text-gray-600">{n.os}</td>
                      <td className="px-5 py-3 text-gray-800">{n.sessionCount}/{n.maxSession}</td>
                      <td className="px-5 py-3"><StatusBadge status={n.status} /></td>
                      {isAdmin && grid.canDrain && (
                        <td className="px-5 py-3 text-right">
                          {n.status === "UP" && (
                            <Button variant="secondary" small busy={busy === `dr${n.id}`} onClick={() => wrap(`dr${n.id}`, () => drainGridNode(grid.id, n.id))}>
                              {t.actions.drain}
                            </Button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="px-5 pt-4 pb-1 text-xs text-gray-400">{t.panels.gridSessions}</div>
          {!st.sessions.length ? (
            <Empty>{t.empty.sessions}</Empty>
          ) : (
            st.sessions.map((s) => (
              <div key={s.id} className="px-5 py-2.5 border-t border-gray-50 flex items-center gap-3 text-sm">
                <span className="flex-1 min-w-0 truncate text-gray-700">
                  {s.browser} {s.browserVersion} {s.name ? `· ${s.name}` : ""}
                  <span className="text-xs text-gray-400 font-mono ml-2">{s.id.slice(0, 12)}</span>
                </span>
                <span className="text-xs text-gray-400">{formatDuration(s.durationMs)}</span>
                {isAdmin && (
                  <Button variant="danger" small busy={busy === `k${s.id}`} onClick={() => wrap(`k${s.id}`, () => killGridSession(grid.id, s.id))}>
                    {t.actions.kill}
                  </Button>
                )}
              </div>
            ))
          )}
        </>
      )}
    </Panel>
  );
}
