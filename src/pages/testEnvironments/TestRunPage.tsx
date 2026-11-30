// pages/testEnvironments/TestRunPage.tsx
// Run report: per-step outcome, how each element was found, and repair suggestions to accept or reject.
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, Square, Wrench, X } from "lucide-react";
import type { Step, StepResult, TestRunDetail } from "@/entities/browseEmAll";
import { artifactUrl, cancelRun, getRun, getTest, repairStep } from "@/features/browseEmAll/api";
import { isActiveStatus, useCanWrite, useResource } from "@/features/browseEmAll/hooks";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { useLangStore } from "@/shared/stores/langStore";
import { fmt } from "@/shared/config/translations/testEnvironments";
import { StatusBadge } from "./components/StatusBadge";
import { LocatorText, Shot } from "./components/shared";
import { Button, ErrorBanner, Loading, Notice, PageShell, Panel } from "./components/ui";
import { BROWSER_LABEL, formatDate, formatDuration, useT } from "./lib";

export function TestRunPage() {
  const { id = "" } = useParams();
  const t = useT();
  const { lang } = useLangStore();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const res = useResource(() => getRun(id), [id], { intervalMs: 1500, shouldPoll: (r) => !r || isActiveStatus(r.status) });
  const run = res.data;
  const current = useResource(() => (run?.testId ? getTest(run.testId) : Promise.resolve(null)), [run?.testId]);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, "accepted" | "rejected">>({});

  const cancel = async () => {
    setCancelling(true);
    try {
      await cancelRun(id);
      await res.reload();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const decide = async (r: StepResult, decision: "accept" | "reject") => {
    if (!run?.testId) return;
    try {
      // Without an explicit locator the service promotes every suggested (or the backup) locator.
      await repairStep(run.testId, r.stepId, { runId: run.id, decision });
      setDecisions((d) => ({ ...d, [r.stepId]: decision === "accept" ? "accepted" : "rejected" }));
      if (decision === "accept") await current.reload();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const active = run && isActiveStatus(run.status);
  const testVersion = current.data?.version;

  return (
    <PageShell
      title={run ? `${t.run.title}: ${run.testName}` : t.run.title}
      back={run?.testId ? `/admin/test-environments/recorder/${run.testId}` : "/admin/test-environments?tab=recorder"}
      subtitle={
        run && (
          <span className="flex flex-wrap items-center gap-2">
            {BROWSER_LABEL[run.browser]} · {run.engine === "grid" ? "Selenium Grid" : "Playwright"} · v{run.testVersion} · {formatDate(run.createdAt, lang)} ·{" "}
            {formatDuration(run.durationMs)} · {run.attempts} {t.run.attempts}
            <StatusBadge status={run.status} />
          </span>
        )
      }
      actions={
        canWrite &&
        active && (
          <Button variant="danger" icon={Square} busy={cancelling} onClick={cancel}>
            {t.run.cancelRun}
          </Button>
        )
      }
    >
      <ErrorBanner message={res.error ?? error} onClose={() => setError(null)} />
      {res.loading && !run ? (
        <Loading />
      ) : run ? (
        <div className="space-y-5">
          {run.error && <Notice tone="warning">{run.failureClass ? `${t.run.failureClasses[run.failureClass]}: ` : ""}{run.error}</Notice>}
          {run.strictPassed != null && (
            <p className="text-sm text-gray-500">
              {t.run.strict}: {run.strictPassed ? t.run.strictYes : t.run.strictNo}
            </p>
          )}
          {testVersion != null && testVersion !== run.testVersion && (
            <Notice>{fmt(t.run.outdated, { runVersion: run.testVersion, testVersion })}</Notice>
          )}
          <Panel title={`${t.recorder.stepEditor} (${run.stepsDone}/${run.stepsTotal})`} bodyClassName="">
            {run.steps.map((step, i) => (
              <StepRow
                key={step.id}
                index={i}
                step={step}
                result={run.stepResults.find((r) => r.index === i)}
                run={run}
                canRepair={canWrite && !!run.testId && !active}
                decision={decisions[step.id]}
                onDecide={decide}
                onOpenTest={() => run.testId && navigate(`/admin/test-environments/recorder/${run.testId}`)}
              />
            ))}
          </Panel>
        </div>
      ) : null}
    </PageShell>
  );
}

function StepRow({ index, step, result, run, canRepair, decision, onDecide }: {
  index: number;
  step: Step;
  result?: StepResult;
  run: TestRunDetail;
  canRepair: boolean;
  decision?: "accepted" | "rejected";
  onDecide: (r: StepResult, d: "accept" | "reject") => Promise<void>;
  onOpenTest: () => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(result?.status === "failed" || result?.status === "healed");
  const [busy, setBusy] = useState(false);
  const pending = !result && isActiveStatus(run.status) && index === run.stepResults.length;
  const status = result?.status ?? (pending ? "running" : "skipped");
  const hasDetail = !!result && (result.warnings.length > 0 || !!result.message || !!result.suggested?.length || !!result.screenshotUrl || !!result.topCandidates?.length);
  const repairable = (result?.via === "similarity" && !!result.suggested?.length) || (result?.via === "backup" && !!result.locatorIndex);
  const showRepair = canRepair && repairable;
  const locIndex = result?.locatorIndex;
  const usedLocator = locIndex != null ? step.target?.locators[locIndex] : undefined;

  return (
    <div className="border-b border-gray-50">
      <div className={`flex items-center gap-3 px-5 py-2.5 ${hasDetail ? "cursor-pointer hover:bg-gray-50" : ""}`} onClick={() => hasDetail && setOpen(!open)}>
        <span className="w-7 text-xs text-gray-400 shrink-0">{index + 1}.</span>
        <span className="flex-1 min-w-0 text-sm text-gray-800 break-all">
          {step.description || `${step.type} ${step.target?.fingerprint?.accessibleName ?? step.target?.locators?.[0]?.value ?? step.value ?? ""}`}
        </span>
        {result?.via && result.via !== "primary" && (
          <span className="text-[11px] text-cyan-700 shrink-0">
            {result.via === "backup" ? t.recorder.backup : t.recorder.similarity}
            {result.score != null && ` · ${t.run.score} ${result.score.toFixed(2)}`}
          </span>
        )}
        {result && <span className="text-xs text-gray-400 shrink-0 w-14 text-right">{formatDuration(result.durationMs)}</span>}
        <StatusBadge status={status} />
      </div>
      {open && result && (
        <div className="px-5 pb-4 pl-15 space-y-3 text-sm" style={{ paddingLeft: "3.25rem" }}>
          {result.message && (
            <p className="text-red-700 break-words">
              {result.failureClass && <b>{t.run.failureClasses[result.failureClass]}: </b>}
              {result.message}
            </p>
          )}
          {result.actual != null && (
            <p className="text-xs text-gray-600">
              {t.run.actual}: <span className="font-mono">{result.actual}</span>
            </p>
          )}
          {result.via && (
            <p className="text-xs text-gray-500">
              {t.run.via}: {t.recorder[result.via]}
              {usedLocator && <> · <LocatorText loc={usedLocator} /></>}
              {result.agreement != null && ` · ${t.run.agreement} ${(result.agreement * 100).toFixed(0)}%`}
              {result.attempts && result.attempts > 1 ? ` · ${result.attempts} ${t.run.attempts}` : ""}
            </p>
          )}
          {result.warnings.length > 0 && (
            <ul className="text-xs text-yellow-700 list-disc pl-4 space-y-0.5">
              {result.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
          {result.topCandidates && result.topCandidates.length > 0 && (
            <div className="text-xs text-gray-500">
              {t.run.candidates}:{" "}
              {result.topCandidates.slice(0, 3).map((c, i) => (
                <span key={i} className="mr-3">
                  &lt;{c.tag}&gt; {c.text ? `“${c.text.slice(0, 30)}”` : ""} {c.score.toFixed(2)}
                </span>
              ))}
            </div>
          )}
          {repairable && (
            <div className="rounded-xl border border-cyan-100 bg-cyan-50/50 p-3 space-y-2">
              <p className="text-xs text-cyan-800 flex items-center gap-1.5">
                <Wrench style={{ width: 13, height: 13 }} /> {t.run.suggestion}
              </p>
              {(result.via === "backup" && usedLocator ? [usedLocator] : result.suggested ?? []).slice(0, 3).map((l, i) => (
                <div key={i}>
                  <LocatorText loc={l} />
                </div>
              ))}
              {result.via === "similarity" && <p className="text-[11px] text-gray-500">{t.run.suggestionHint}</p>}
              {decision ? (
                <p className="text-xs text-gray-600">{decision === "accepted" ? t.run.accepted : t.run.rejected}</p>
              ) : (
                showRepair && (
                  <div className="flex gap-2">
                    <Button
                      small
                      icon={Check}
                      busy={busy}
                      onClick={async () => {
                        setBusy(true);
                        await onDecide(result, "accept");
                        setBusy(false);
                      }}
                    >
                      {t.actions.accept}
                    </Button>
                    <Button variant="secondary" small icon={X} disabled={busy} onClick={() => onDecide(result, "reject")}>
                      {t.actions.reject}
                    </Button>
                  </div>
                )
              )}
            </div>
          )}
          {result.screenshotUrl && <Shot src={artifactUrl(result.screenshotUrl)} className="max-w-xl" />}
        </div>
      )}
    </div>
  );
}
