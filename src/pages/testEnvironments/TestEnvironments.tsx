// pages/testEnvironments/TestEnvironments.tsx
import { useSearchParams } from "react-router-dom";
import { BarChart2, Camera, CheckCircle, Circle, GitCompare, Monitor, RefreshCw, Server, X } from "lucide-react";
import { StatCard } from "@/shared/ui/admin/components/StatCard";
import { danger, primary, success, warning } from "@/shared/styles/colors";
import { getStats } from "@/features/browseEmAll/api";
import { useCanWrite, useResource } from "@/features/browseEmAll/hooks";
import { Notice, PageShell } from "./components/ui";
import { AnalyticsTab, CompareTab, LiveTab, VisualTab } from "./tabs/ManualTabs";
import { RecorderTab } from "./tabs/RecorderTab";
import { SeleniumTab } from "./tabs/SeleniumTab";
import { useT } from "./lib";

type ManualTab = "live" | "compare" | "visual" | "analytics";
type AutoTab = "recorder" | "selenium";
type Tab = ManualTab | AutoTab;

const MANUAL: ManualTab[] = ["live", "compare", "visual", "analytics"];
const AUTO: AutoTab[] = ["recorder", "selenium"];

export function TestEnvironments() {
  const t = useT();
  const canWrite = useCanWrite();
  const [params, setParams] = useSearchParams();
  const raw = params.get("tab") as Tab | null;
  const tab: Tab = raw && [...MANUAL, ...AUTO].includes(raw) ? raw : "live";
  const mainTab = (AUTO as string[]).includes(tab) ? "automated" : "manual";
  const setTab = (next: Tab) => setParams({ tab: next }, { replace: true });
  const stats = useResource(getStats, [], { intervalMs: 30_000 });
  const s = stats.data;

  const overviewCards = [
    { label: t.stats.totalTests, value: s ? s.totalTests.toLocaleString() : "–", deltaLabel: `${s?.todayTests ?? 0} ${t.stats.today}`, icon: Monitor, color: primary, bg: "#EEF2FF" },
    { label: t.stats.passed, value: s ? s.passed.toLocaleString() : "–", deltaLabel: t.stats.allTime, icon: CheckCircle, color: success, bg: "#EBFBEE" },
    { label: t.stats.failed, value: s ? s.failed.toLocaleString() : "–", deltaLabel: t.stats.allTime, icon: X, color: danger, bg: "#FFF5F5" },
    { label: t.stats.avgDuration, value: s ? `${s.avgDurationSec}s` : "–", deltaLabel: t.stats.perTest, icon: RefreshCw, color: warning, bg: "#FFF9DB" },
  ];

  const subTabs: { key: Tab; label: string; Icon: React.ElementType }[] =
    mainTab === "manual"
      ? [
          { key: "live", label: t.manualTabs.live, Icon: Monitor },
          { key: "compare", label: t.manualTabs.compare, Icon: GitCompare },
          { key: "visual", label: t.manualTabs.visual, Icon: Camera },
          { key: "analytics", label: t.manualTabs.analytics, Icon: BarChart2 },
        ]
      : [
          { key: "recorder", label: t.autoTabs.recorder, Icon: Circle },
          { key: "selenium", label: t.autoTabs.selenium, Icon: Server },
        ];

  return (
    <PageShell title={t.pageTitle} subtitle={t.pageSubtitle} back={false}>
      {stats.error && <Notice tone="warning">{t.footer.serviceDown}: {stats.error}</Notice>}
      {!canWrite && <Notice>{t.readOnly}</Notice>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {overviewCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="mb-6 flex items-center gap-2 border-b border-gray-200">
        {(["manual", "automated"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setTab(m === "manual" ? "live" : "recorder")}
            className={`px-4 py-2.5 text-sm transition-colors relative cursor-pointer ${mainTab === m ? "text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
          >
            {m === "manual" ? t.mainTabs.manual : t.mainTabs.automated}
            {mainTab === m && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: primary }} />}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-gray-100 w-fit">
          {subTabs.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all cursor-pointer ${
                tab === key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon style={{ width: 14, height: 14 }} />
              {label}
            </button>
          ))}
        </div>

        {tab === "live" && <LiveTab />}
        {tab === "compare" && <CompareTab />}
        {tab === "visual" && <VisualTab />}
        {tab === "analytics" && <AnalyticsTab />}
        {tab === "recorder" && <RecorderTab />}
        {tab === "selenium" && <SeleniumTab />}
      </div>
    </PageShell>
  );
}
