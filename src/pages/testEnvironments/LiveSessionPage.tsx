// pages/testEnvironments/LiveSessionPage.tsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Power } from "lucide-react";
import { closeLiveSession, getLiveSession } from "@/features/browseEmAll/api";
import { useCanWrite, useResource } from "@/features/browseEmAll/hooks";
import { useRemoteSession } from "@/features/browseEmAll/useRemoteSession";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { useLangStore } from "@/shared/stores/langStore";
import { RemoteBrowser, ConsolePanel } from "./components/RemoteBrowser";
import { StatusBadge } from "./components/StatusBadge";
import { Button, ErrorBanner, Loading, Notice, PageShell, Panel } from "./components/ui";
import { ScreenshotList } from "./components/shared";
import { BROWSER_LABEL, formatDate, formatDuration, useT } from "./lib";

export function LiveSessionPage() {
  const { id = "" } = useParams();
  const t = useT();
  const { lang } = useLangStore();
  const navigate = useNavigate();
  const canWrite = useCanWrite();
  const session = useResource(() => getLiveSession(id), [id]);
  const s = session.data;
  const [shots, setShots] = useState<string[]>([]);
  const remote = useRemoteSession(s?.active ? id : null, { onScreenshot: (url) => setShots((p) => [url, ...p]) });
  const [error, setError] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);

  // The recorder owns record sessions; send the user there.
  useEffect(() => {
    if (s?.kind === "record" && s.testId) navigate(`/admin/test-environments/recorder/${s.testId}`, { replace: true });
    else if (s?.kind === "compare" && s.compareGroupId) navigate(`/admin/test-environments/compare/${s.compareGroupId}`, { replace: true });
  }, [s?.kind, s?.testId, s?.compareGroupId, navigate]);

  const end = async () => {
    setEnding(true);
    try {
      await closeLiveSession(id);
      await session.reload();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setEnding(false);
    }
  };

  const live = s?.active && remote.status !== "closed";

  return (
    <PageShell
      title={s?.url ?? t.manualTabs.live}
      subtitle={
        s && (
          <span className="flex flex-wrap items-center gap-2">
            {BROWSER_LABEL[s.browser]} · {s.resolution} · {formatDate(s.startedAt, lang)} · {t.live.duration} {formatDuration(s.durationMs)}
            <StatusBadge status={live ? "running" : s.status} />
          </span>
        )
      }
      actions={canWrite && live && <Button variant="danger" icon={Power} busy={ending} onClick={end}>{t.actions.end}</Button>}
    >
      <ErrorBanner message={session.error ?? error} onClose={() => setError(null)} />
      {session.loading && !s ? (
        <Loading />
      ) : s && !s.active ? (
        <Notice>{s.error ?? t.live.ended}</Notice>
      ) : s ? (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5">
          <RemoteBrowser remote={remote} readOnly={!canWrite} />
          <div className="space-y-5">
            <ConsolePanel remote={remote} />
            {shots.length > 0 && (
              <Panel title={t.live.screenshotTaken} bodyClassName="p-3">
                <ScreenshotList urls={shots} />
              </Panel>
            )}
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
