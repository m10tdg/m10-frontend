import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  Check,
  Clock,
  History,
  Inbox,
  Loader2,
  Package,
  RefreshCw,
  Send,
  Shield,
  Star,
  Users,
  X,
} from "lucide-react";

import { AdminSidebar } from "@/shared/ui/admin/components/AdminSidebar";
import { TopBar } from "@/shared/ui/admin/components/TopBar";
import { StatCard } from "@/shared/ui/admin/components/StatCard";
import { LicenseStatusBadge } from "@/pages/license/components/LicenseStatusBadge";
import { useLangStore } from "@/shared/stores/langStore";
import { primary, danger, warning, success, bg } from "@/shared/styles/colors";
import { getApiErrorStatus } from "@/shared/lib/apiError";
import { fill } from "@/features/browseEmAll/format";
import { daysUntil, formatDay, formatPrice, localeOf } from "@/features/licensing/format";
import { getLicenseOverview, requestPlan, withdrawPlanRequest } from "@/features/licensing/api";
import { licensingTranslations, type LicensingCopy } from "@/shared/config/translations/licensing";
import type { LicenseEvent, LicenseOverview, Plan, TenantLicense } from "@/entities/licensing";

type Tab = "overview" | "plans" | "history";
const CARD = "rounded-2xl border border-gray-100 bg-white";
const IN_FORCE = new Set(["active", "expiring"]);
const CURRENT = new Set(["active", "expiring", "scheduled", "suspended"]);

export function LicenseManagement() {
  const { lang } = useLangStore();
  const tx = licensingTranslations[lang];
  const t = tx.tenant;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [data, setData] = useState<LicenseOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<"forbidden" | "failed" | null>(null);
  const [requesting, setRequesting] = useState<Plan | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getLicenseOverview());
      setLoadError(null);
    } catch (error) {
      setLoadError(getApiErrorStatus(error) === 403 ? "forbidden" : "failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const current = data?.licenses.filter((l) => CURRENT.has(l.effectiveStatus)) ?? [];
  const past = data?.licenses.filter((l) => !CURRENT.has(l.effectiveStatus)) ?? [];
  const inForce = current.filter((l) => IN_FORCE.has(l.effectiveStatus));
  const pendingRequests = data?.requests.filter((r) => r.status === "pending") ?? [];
  const nextEnd = inForce
    .map((l) => l.endsOn)
    .filter((d): d is string => d !== null)
    .sort()[0];
  const seats = data?.seats;
  const over = seats?.enforced && seats.total !== null ? seats.used - seats.total : 0;

  const withdraw = async (id: string) => {
    try {
      await withdrawPlanRequest(id);
      setNotice({ tone: "success", text: t.requests.withdrawn });
      await load();
    } catch {
      setNotice({ tone: "error", text: tx.common.genericError });
    }
  };

  const statCards = [
    {
      label: t.stats.seats,
      value: seats?.enforced ? fill(t.stats.seatsOf, { used: seats.used, total: seats.total ?? 0 }) : String(seats?.used ?? 0),
      deltaLabel: !seats?.enforced
        ? t.stats.notLimited
        : seats.available
          ? fill(t.stats.available, { n: seats.available })
          : t.stats.full,
      icon: Users,
      color: over > 0 ? danger : primary,
      bg: over > 0 ? "#FFF5F5" : "#EEF2FF",
    },
    {
      label: t.stats.licenses,
      value: inForce.filter((l) => l.plan.kind === "base").length,
      deltaLabel: fill(t.stats.addons, { n: inForce.filter((l) => l.plan.kind === "addon").length }),
      icon: BadgeCheck,
      color: success,
      bg: "#EBFBEE",
    },
    {
      label: t.stats.ends,
      value: nextEnd ? formatDay(nextEnd, lang) : "—",
      deltaLabel: nextEnd ? fill(t.stats.inDays, { n: daysUntil(nextEnd) }) : t.stats.noEnd,
      icon: CalendarClock,
      color: nextEnd && daysUntil(nextEnd) <= 30 ? warning : "#7048E8",
      bg: nextEnd && daysUntil(nextEnd) <= 30 ? "#FFF9DB" : "#F3F0FF",
    },
    {
      label: t.stats.requests,
      value: pendingRequests.length,
      deltaLabel: t.stats.awaiting,
      icon: Inbox,
      color: warning,
      bg: "#FFF9DB",
    },
  ];

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: bg, fontFamily: "Inter, sans-serif" }}>
      <AdminSidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar lang={lang} notifCount={0} onNotifClick={() => undefined} />

        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-gray-900 mb-0.5" style={{ fontSize: "1.375rem" }}>
                {t.title}
              </h1>
              <p className="text-sm text-gray-500">{t.subtitle}</p>
            </div>
            <button
              onClick={load}
              disabled={loading}
              aria-label="Refresh"
              className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={loading ? "animate-spin" : ""} style={{ width: 16, height: 16 }} />
            </button>
          </div>

          {loadError === "forbidden" ? (
            <div className={`${CARD} p-10 text-center`}>
              <Shield className="mx-auto mb-3 text-gray-300" style={{ width: 40, height: 40 }} />
              <p className="text-sm text-gray-600">{t.adminOnly}</p>
            </div>
          ) : loadError === "failed" && !data ? (
            <div className={`${CARD} p-6 flex items-center justify-between gap-3`}>
              <p className="text-sm text-red-600">{t.loadError}</p>
              <button onClick={load} className="text-sm text-red-700 underline cursor-pointer">
                {tx.common.retry}
              </button>
            </div>
          ) : !data ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin text-gray-300" style={{ width: 32, height: 32 }} />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {statCards.map((card) => (
                  <StatCard key={card.label} {...card} />
                ))}
              </div>

              {over > 0 && (
                <div className="mb-6 flex gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertTriangle className="shrink-0" style={{ width: 18, height: 18 }} />
                  {fill(t.overLimit, { n: over })}
                </div>
              )}
              {notice && (
                <div
                  role="status"
                  className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                    notice.tone === "success" ? "border-green-100 bg-green-50 text-green-700" : "border-red-100 bg-red-50 text-red-600"
                  }`}
                >
                  {notice.text}
                  <button onClick={() => setNotice(null)} aria-label="Dismiss" className="cursor-pointer opacity-70 hover:opacity-100">
                    <X style={{ width: 14, height: 14 }} />
                  </button>
                </div>
              )}

              <div className="mb-6 flex items-center gap-2 border-b border-gray-200">
                {(["overview", "plans", "history"] as const).map((key) => (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    className={`px-4 py-2.5 text-sm transition-colors relative cursor-pointer ${
                      tab === key ? "text-gray-900" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {t.tabs[key]}
                    {key === "plans" && pendingRequests.length > 0 && (
                      <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-xs text-amber-800">{pendingRequests.length}</span>
                    )}
                    {tab === key && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: primary }} />}
                  </button>
                ))}
              </div>

              {tab === "overview" && (
                <div className="space-y-6">
                  {current.length === 0 && (
                    <div className={`${CARD} p-10 text-center`}>
                      <Package className="mx-auto mb-3 text-gray-300" style={{ width: 40, height: 40 }} />
                      <h2 className="text-base text-gray-900 mb-1">{t.noLicense.title}</h2>
                      <p className="mx-auto mb-5 max-w-md text-sm text-gray-500">{t.noLicense.body}</p>
                      <button
                        onClick={() => setTab("plans")}
                        className="px-4 py-2 rounded-lg text-sm text-white cursor-pointer hover:opacity-90"
                        style={{ backgroundColor: primary }}
                      >
                        {t.noLicense.cta}
                      </button>
                    </div>
                  )}
                  <div className="grid gap-4 lg:grid-cols-2">
                    {current.map((l) => (
                      <LicenseCard key={l.id} license={l} tx={tx} lang={lang} seatsUsed={data.seats.used} />
                    ))}
                  </div>
                  {past.length > 0 && (
                    <div className={`${CARD} overflow-hidden`}>
                      <h2 className="px-5 py-4 border-b border-gray-100 text-sm text-gray-700">{t.inactiveTitle}</h2>
                      <div className="divide-y divide-gray-50">
                        {past.map((l) => (
                          <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                            <div>
                              <p className="text-sm text-gray-700">{l.plan.name}</p>
                              <p className="text-xs text-gray-400">
                                {formatDay(l.startsOn, lang)} – {l.endsOn ? formatDay(l.endsOn, lang) : tx.common.noEndDate}
                              </p>
                            </div>
                            <LicenseStatusBadge status={l.effectiveStatus} label={tx.common.statuses[l.effectiveStatus]} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === "plans" && (
                <PlansTab
                  tx={tx}
                  lang={lang}
                  data={data}
                  inForce={inForce}
                  onRequest={setRequesting}
                  onWithdraw={withdraw}
                />
              )}

              {tab === "history" && <HistoryTab tx={tx} lang={lang} history={data.history} />}
            </>
          )}
        </main>

        <footer className="px-6 py-3 border-t border-gray-200 bg-white">
          <p className="text-xs text-gray-400">© 2026 M10 Platform · Technology Development Group</p>
        </footer>
      </div>

      {requesting && data && (
        <RequestDialog
          tx={tx}
          plan={requesting}
          currentUsers={data.seats.used}
          onClose={() => setRequesting(null)}
          onSent={async () => {
            setRequesting(null);
            setNotice({ tone: "success", text: t.requestModal.sent });
            await load();
          }}
        />
      )}
    </div>
  );
}

function PriceLine({ tx, lang, plan }: { tx: LicensingCopy; lang: string; plan: Pick<Plan, "priceCents" | "currency" | "billingPeriod"> }) {
  const price = formatPrice(plan.priceCents, plan.currency, lang);
  return (
    <p className="text-gray-900">
      <span className="text-xl">{price ?? tx.common.customPricing}</span>
      {price && <span className="ml-1 text-sm text-gray-500">{tx.common.per[plan.billingPeriod]}</span>}
    </p>
  );
}

function FeatureList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm text-gray-600">
          <Check className="mt-0.5 shrink-0 text-green-600" style={{ width: 15, height: 15 }} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function LicenseCard({ license, tx, lang, seatsUsed }: { license: TenantLicense; tx: LicensingCopy; lang: string; seatsUsed: number }) {
  const t = tx.tenant;
  const { plan } = license;
  const days = license.endsOn ? daysUntil(license.endsOn) : null;
  const pct = license.seats ? Math.min(100, Math.round((seatsUsed / license.seats) * 100)) : 0;

  return (
    <article className={`${CARD} p-5`}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base text-gray-900">{plan.name}</h2>
            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{tx.common.kinds[plan.kind]}</span>
          </div>
          {plan.description && <p className="mt-1 text-sm text-gray-500">{plan.description}</p>}
        </div>
        <LicenseStatusBadge status={license.effectiveStatus} label={tx.common.statuses[license.effectiveStatus]} />
      </div>

      <PriceLine tx={tx} lang={lang} plan={plan} />

      <div className="my-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <CalendarClock style={{ width: 13, height: 13 }} />
          {license.effectiveStatus === "scheduled"
            ? fill(t.card.startsIn, { date: formatDay(license.startsOn, lang) })
            : `${fill(t.card.from, { date: formatDay(license.startsOn, lang) })} ${
                license.endsOn ? fill(t.card.until, { date: formatDay(license.endsOn, lang) }) : `· ${tx.common.noEndDate}`
              }`}
        </span>
        {days !== null && days >= 0 && license.effectiveStatus !== "scheduled" && (
          <span className={`flex items-center gap-1.5 ${days <= 30 ? "text-amber-600" : ""}`}>
            <Clock style={{ width: 13, height: 13 }} />
            {fill(t.card.daysLeft, { n: days })}
          </span>
        )}
      </div>

      {plan.kind === "base" && license.seats !== null && (
        <div className="mb-4">
          <div className="mb-1.5 flex justify-between text-xs text-gray-500">
            <span>{t.stats.seats}</span>
            <span className={seatsUsed > license.seats ? "text-red-600" : ""}>
              {fill(t.stats.seatsOf, { used: seatsUsed, total: license.seats })}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full"
              style={{ width: `${pct}%`, backgroundColor: pct >= 100 ? danger : pct >= 80 ? warning : success }}
            />
          </div>
        </div>
      )}

      <FeatureList
        items={[
          plan.monthlyTestRuns ? fill(tx.common.testRuns, { n: plan.monthlyTestRuns.toLocaleString(localeOf(lang)) }) : tx.common.unlimitedRuns,
          ...plan.features,
        ]}
      />
    </article>
  );
}

function PlansTab({
  tx,
  lang,
  data,
  inForce,
  onRequest,
  onWithdraw,
}: {
  tx: LicensingCopy;
  lang: string;
  data: LicenseOverview;
  inForce: TenantLicense[];
  onRequest: (plan: Plan) => void;
  onWithdraw: (id: string) => void;
}) {
  const t = tx.tenant;
  const currentPlanIds = new Set(inForce.map((l) => l.planId));
  const pendingPlanIds = new Set(data.requests.filter((r) => r.status === "pending").map((r) => r.planId));
  const dateTime = useMemo(() => new Intl.DateTimeFormat(localeOf(lang), { dateStyle: "medium" }), [lang]);

  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-500">{t.plans.intro}</p>
      {data.plans.length === 0 ? (
        <div className={`${CARD} p-10 text-center text-sm text-gray-400`}>{t.plans.empty}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.plans.map((plan) => {
            const isCurrent = currentPlanIds.has(plan.id);
            const isPending = pendingPlanIds.has(plan.id);
            return (
              <article
                key={plan.id}
                className={`${CARD} flex flex-col p-5 ${plan.isPopular ? "ring-2 ring-blue-200" : ""}`}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="text-base text-gray-900">{plan.name}</h3>
                  <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{tx.common.kinds[plan.kind]}</span>
                  {plan.isPopular && (
                    <span className="flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                      <Star style={{ width: 11, height: 11 }} />
                      {tx.common.popular}
                    </span>
                  )}
                </div>
                <PriceLine tx={tx} lang={lang} plan={plan} />
                {plan.description && <p className="mt-2 text-sm text-gray-500">{plan.description}</p>}
                <div className="my-4">
                  <FeatureList
                    items={[
                      ...(plan.kind === "base"
                        ? [plan.maxSeats ? fill(tx.common.upToSeats, { n: plan.maxSeats }) : fill(tx.common.seats, { n: tx.common.unlimited })]
                        : []),
                      plan.monthlyTestRuns
                        ? fill(tx.common.testRuns, { n: plan.monthlyTestRuns.toLocaleString(localeOf(lang)) })
                        : tx.common.unlimitedRuns,
                      ...plan.features,
                    ]}
                  />
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-2">
                  {isCurrent && (
                    <span className="rounded-md bg-green-50 px-2 py-1 text-xs text-green-700">{t.plans.current}</span>
                  )}
                  {isPending ? (
                    <span className="rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-700">{t.plans.pending}</span>
                  ) : (
                    <button
                      onClick={() => onRequest(plan)}
                      className="ml-auto flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: primary }}
                    >
                      <Send style={{ width: 14, height: 14 }} />
                      {isCurrent ? t.plans.requestChange : t.plans.request}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className={`${CARD} overflow-hidden`}>
        <h2 className="px-5 py-4 border-b border-gray-100 text-sm text-gray-700">{t.requests.title}</h2>
        {data.requests.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-gray-400">{t.requests.empty}</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-gray-900">{r.planName}</span>
                    <LicenseStatusBadge status={r.status} label={tx.common.requestStatuses[r.status]} />
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {dateTime.format(new Date(r.createdAt))}
                    {r.seats !== null && ` · ${fill(t.requests.seats, { n: r.seats })}`}
                    {r.requestedBy && ` · ${r.requestedBy.name}`}
                  </p>
                  {r.message && <p className="mt-1 text-xs text-gray-600">“{r.message}”</p>}
                  {r.responseNote && <p className="mt-1 text-xs text-gray-600">{fill(t.requests.response, { note: r.responseNote })}</p>}
                </div>
                {r.status === "pending" && (
                  <button
                    onClick={() => onWithdraw(r.id)}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 cursor-pointer"
                  >
                    {t.requests.withdraw}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function eventDetail(tx: LicensingCopy, lang: string, event: LicenseEvent): string | null {
  const d = event.detail as Record<string, string | number | null | undefined>;
  const day = (v: unknown) => (typeof v === "string" ? formatDay(v, lang) : tx.common.noEndDate);
  switch (event.action) {
    case "assigned":
      return [
        d.seats ? fill(tx.common.seats, { n: d.seats }) : null,
        `${day(d.startsOn)} – ${d.endsOn ? day(d.endsOn) : tx.common.noEndDate}`,
      ]
        .filter(Boolean)
        .join(" · ");
    case "seats_changed":
      return fill(tx.tenant.history.seatsChange, { from: d.from ?? "—", to: d.to ?? "—" });
    case "renewed":
    case "end_date_changed":
    case "start_date_changed":
      return fill(tx.tenant.history.dateChange, { from: day(d.from), to: day(d.to) });
    case "requested":
      return [d.seats ? fill(tx.common.seats, { n: d.seats }) : null, d.message ? `“${d.message}”` : null].filter(Boolean).join(" · ") || null;
    case "request_approved":
    case "request_declined":
      return d.note ? `“${d.note}”` : null;
    default:
      return null;
  }
}

function HistoryTab({ tx, lang, history }: { tx: LicensingCopy; lang: string; history: LicenseEvent[] }) {
  const t = tx.tenant.history;
  const dateTime = useMemo(() => new Intl.DateTimeFormat(localeOf(lang), { dateStyle: "medium", timeStyle: "short" }), [lang]);
  return (
    <div className={`${CARD} overflow-hidden`}>
      <h2 className="flex items-center gap-2 px-5 py-4 border-b border-gray-100 text-sm text-gray-700">
        <History style={{ width: 15, height: 15 }} />
        {t.title}
      </h2>
      {history.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-gray-400">{t.empty}</p>
      ) : (
        <ol className="divide-y divide-gray-50">
          {history.map((event) => {
            const detail = eventDetail(tx, lang, event);
            return (
              <li key={event.id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="text-sm text-gray-900">
                    {tx.common.actions[event.action] ?? event.action}
                    <span className="text-gray-400"> · {event.planName}</span>
                  </p>
                  {detail && <p className="mt-0.5 text-xs text-gray-500">{detail}</p>}
                </div>
                <div className="text-right text-xs text-gray-400">
                  <p>{dateTime.format(new Date(event.createdAt))}</p>
                  <p>{event.actorKind === "owner" ? t.byOwner : event.actorName}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function RequestDialog({
  tx,
  plan,
  currentUsers,
  onClose,
  onSent,
}: {
  tx: LicensingCopy;
  plan: Plan;
  currentUsers: number;
  onClose: () => void;
  onSent: () => void;
}) {
  const t = tx.tenant.requestModal;
  const [seats, setSeats] = useState(String(Math.max(plan.defaultSeats ?? 1, Math.min(currentUsers, plan.maxSeats ?? currentUsers))));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestPlan({ planId: plan.id, seats: plan.kind === "base" ? Number(seats) || null : null, message: message.trim() });
      onSent();
    } catch (err) {
      const status = getApiErrorStatus(err);
      setError(status === 409 ? t.duplicate : tx.common.genericError);
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label={fill(t.title, { plan: plan.name })}
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg text-gray-900">{fill(t.title, { plan: plan.name })}</h2>
          <button type="button" onClick={onClose} aria-label={tx.common.close} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>
        <div className="space-y-4 p-6">
          {plan.kind === "base" && (
            <div>
              <label htmlFor="request-seats" className="block text-xs text-gray-500 mb-1.5">
                {t.seats}
              </label>
              <input
                id="request-seats"
                type="number"
                min={1}
                max={plan.maxSeats ?? undefined}
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-400">
                {fill(t.currentUsers, { n: currentUsers })}
                {plan.maxSeats ? ` ${fill(t.seatsHint, { n: plan.maxSeats })}` : ""}
              </p>
            </div>
          )}
          <div>
            <label htmlFor="request-message" className="block text-xs text-gray-500 mb-1.5">
              {t.message}
            </label>
            <textarea
              id="request-message"
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.messagePlaceholder}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer">
            {tx.common.cancel}
          </button>
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-lg text-sm text-white flex items-center gap-2 cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: primary }}
          >
            {busy ? <Loader2 className="animate-spin" style={{ width: 14, height: 14 }} /> : <Send style={{ width: 14, height: 14 }} />}
            {t.send}
          </button>
        </div>
      </form>
    </div>
  );
}
