// pages/testEnvironments/VisualRunPage.tsx
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle, RefreshCw } from "lucide-react";
import type { VisualShot } from "@/entities/browseEmAll";
import { approveVisualShots, artifactUrl, getVisualRun, rerunVisual } from "@/features/browseEmAll/api";
import { isActiveStatus, useCanWrite, useResource } from "@/features/browseEmAll/hooks";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { useLangStore } from "@/shared/stores/langStore";
import { fmt } from "@/shared/config/translations/testEnvironments";
import { StatusBadge } from "./components/StatusBadge";
import { Shot } from "./components/shared";
import { Button, ErrorBanner, Loading, PageShell, Panel } from "./components/ui";
import { BROWSER_LABEL, browserList, formatDate, formatDuration, pct, useT } from "./lib";

type View = "image" | "diff" | "ref";

export function VisualRunPage() {
  const { id = "" } = useParams();
  const t = useT();
  const { lang } = useLangStore();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const res = useResource(() => getVisualRun(id), [id], {
    intervalMs: 2000,
    shouldPoll: (d) => !d || isActiveStatus(d.run.status),
  });
  const run = res.data?.run;
  const shots = res.data?.shots ?? [];
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const approve = async (shotIds?: string[]) => {
    setBusy(shotIds?.[0] ?? "all");
    setError(null);
    try {
      res.setData(await approveVisualShots(id, shotIds));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const rerun = async () => {
    setBusy("rerun");
    try {
      navigate(`/admin/test-environments/visual/${await rerunVisual(id)}`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const byResolution = shots.reduce<Record<string, VisualShot[]>>((acc, s) => {
    (acc[s.resolution] ??= []).push(s);
    return acc;
  }, {});
  const approvable = shots.some((s) => s.imageUrl && (s.status === "new" || s.status === "failed"));
  const active = run && isActiveStatus(run.status);

  return (
    <PageShell
      title={run?.url ?? t.manualTabs.visual}
      subtitle={
        run && (
          <span className="flex flex-wrap items-center gap-2">
            {browserList(run.browsers)} · {run.resolutions.join(", ")} · {formatDate(run.createdAt, lang)} · {formatDuration(run.durationMs)}
            <StatusBadge status={run.status} />
          </span>
        )
      }
      actions={
        canWrite &&
        run &&
        !active && (
          <>
            {approvable && (
              <Button icon={CheckCircle} busy={busy === "all"} onClick={() => approve()}>
                {t.actions.approveAll}
              </Button>
            )}
            <Button variant="secondary" icon={RefreshCw} busy={busy === "rerun"} onClick={rerun}>
              {t.actions.rerun}
            </Button>
          </>
        )
      }
    >
      <ErrorBanner message={res.error ?? error ?? run?.error} onClose={() => setError(null)} />
      {res.loading && !run ? (
        <Loading />
      ) : run ? (
        <div className="space-y-5">
          <p className="text-sm text-gray-500">
            {fmt(t.visual.counts, run.counts)} · {t.fields.tolerance}: {run.tolerance}% · {t.fields.reference}: {BROWSER_LABEL[run.referenceBrowser]}
            {run.fullPage ? ` · ${t.fields.fullPage}` : ""}
          </p>
          {Object.entries(byResolution).map(([resolution, list]) => (
            <Panel key={resolution} title={`${t.visual.shots} · ${resolution}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {list.map((s) => (
                  <ShotCard
                    key={s.id}
                    shot={s}
                    isReference={s.browser === run.referenceBrowser}
                    canApprove={canWrite && !active}
                    busy={busy === s.id}
                    onApprove={() => approve([s.id])}
                  />
                ))}
              </div>
            </Panel>
          ))}
        </div>
      ) : null}
    </PageShell>
  );
}

function ShotCard({ shot, isReference, canApprove, busy, onApprove }: {
  shot: VisualShot;
  isReference: boolean;
  canApprove: boolean;
  busy: boolean;
  onApprove: () => void;
}) {
  const t = useT();
  const views: View[] = ["image", ...(shot.diffUrl ? (["diff"] as View[]) : []), ...(shot.refDiffUrl ? (["ref"] as View[]) : [])];
  const [view, setView] = useState<View>(shot.status === "failed" && shot.diffUrl ? "diff" : "image");
  const src = view === "diff" ? shot.diffUrl : view === "ref" ? shot.refDiffUrl : shot.imageUrl;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-gray-800">
          {BROWSER_LABEL[shot.browser]} {isReference && <span className="text-xs text-gray-400">({t.compare.reference})</span>}
        </span>
        <StatusBadge status={shot.status} />
      </div>
      {views.length > 1 && (
        <div className="flex gap-1 text-xs">
          {views.map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-2 py-1 rounded-md cursor-pointer ${view === v ? "bg-blue-50 text-blue-700" : "text-gray-500 hover:bg-gray-50"}`}
            >
              {t.visual.views[v]}
            </button>
          ))}
        </div>
      )}
      {shot.error ? <p className="text-xs text-red-600 break-words">{shot.error}</p> : <Shot src={artifactUrl(src)} />}
      <div className="text-xs text-gray-500 space-y-0.5">
        {shot.hasBaseline ? (
          <div>{t.visual.baseline}: {pct(shot.mismatchPct)}</div>
        ) : (
          shot.status !== "pending" && !shot.error && <div className="text-gray-400">{t.visual.noBaseline}</div>
        )}
        {shot.refMismatchPct != null && <div>{t.visual.crossBrowser}: {pct(shot.refMismatchPct)}</div>}
      </div>
      {canApprove && shot.imageUrl && (shot.status === "new" || shot.status === "failed") && (
        <Button variant="secondary" small icon={CheckCircle} busy={busy} onClick={onApprove}>
          {t.actions.approve}
        </Button>
      )}
    </div>
  );
}
