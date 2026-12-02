import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Ban, CalendarPlus, Check, Inbox, Pause, Pencil, Play, Plus, X } from "lucide-react";

import type { TenantSummary } from "@/entities/auth";
import type { EffectiveLicenseStatus, LicenseRequest, OwnerLicense, OwnerPlan } from "@/entities/licensing";
import {
  approveLicenseRequest,
  assignLicense,
  declineLicenseRequest,
  listLicenseRequests,
  listLicenses,
  listPlans,
  listTenants,
  updateLicense,
} from "@/features/owner/api";
import { formatDay } from "@/features/licensing/format";
import { fill } from "@/features/browseEmAll/format";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { licensingTranslations, type LicensingCopy } from "@/shared/config/translations/licensing";
import { ownerTranslations } from "@/shared/config/translations/owner";
import { useLangStore } from "@/shared/stores/langStore";
import { LicenseStatusBadge } from "@/pages/license/components/LicenseStatusBadge";
import { Notice } from "@/pages/owner/components/Notice";
import { OwnerDialog } from "@/pages/owner/components/OwnerDialog";
import { ownerInput, ownerPrimaryButton, ownerSecondaryButton } from "@/pages/owner/components/ownerStyles";
import { RefreshButton } from "@/pages/owner/components/RefreshButton";
import { useOwnerResource } from "@/pages/owner/useOwnerResource";

const STATUSES: EffectiveLicenseStatus[] = ["active", "expiring", "scheduled", "expired", "suspended", "cancelled"];

async function loadAll() {
  const [licenses, requests, plans, tenants] = await Promise.all([
    listLicenses(),
    listLicenseRequests(),
    listPlans(),
    listTenants(),
  ]);
  return { licenses, requests, plans, tenants };
}

const EMPTY = {
  licenses: [] as OwnerLicense[],
  requests: [] as LicenseRequest[],
  plans: [] as OwnerPlan[],
  tenants: [] as TenantSummary[],
};

const isoDay = (date: Date) => date.toISOString().slice(0, 10);
const todayIso = () => isoDay(new Date());

/** One year after the later of today and the current end date. */
function renewedEnd(endsOn: string | null): string {
  const base = endsOn && endsOn > todayIso() ? new Date(`${endsOn}T00:00:00Z`) : new Date(`${todayIso()}T00:00:00Z`);
  base.setUTCFullYear(base.getUTCFullYear() + 1);
  return isoDay(base);
}

type Dialog =
  | { kind: "assign" }
  | { kind: "edit"; license: OwnerLicense }
  | { kind: "approve"; request: LicenseRequest }
  | { kind: "decline"; request: LicenseRequest }
  | null;

export function OwnerLicensesPage() {
  const { lang } = useLangStore();
  const ownerTx = ownerTranslations[lang];
  const tx = licensingTranslations[lang];
  const t = tx.owner.licenses;
  const { data, loading, failed, reload } = useOwnerResource(loadAll, EMPTY);
  const [tenantFilter, setTenantFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<EffectiveLicenseStatus | "">("");
  const [showResolved, setShowResolved] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const pending = data.requests.filter((r) => r.status === "pending");
  const requests = showResolved ? data.requests : pending;
  const licenses = data.licenses.filter(
    (l) => (!tenantFilter || l.tenantId === tenantFilter) && (!statusFilter || l.effectiveStatus === statusFilter),
  );

  // Seats in force per tenant, to show usage against the whole workspace limit.
  const seatsInForce = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of data.licenses) {
      if (l.planKind === "base" && (l.effectiveStatus === "active" || l.effectiveStatus === "expiring")) {
        map.set(l.tenantId, (map.get(l.tenantId) ?? 0) + (l.seats ?? 0));
      }
    }
    return map;
  }, [data.licenses]);

  const done = async (text: string) => {
    setDialog(null);
    setNotice({ kind: "success", text });
    await reload();
  };

  const quickUpdate = async (license: OwnerLicense, change: Parameters<typeof updateLicense>[1]) => {
    if (change.status === "cancelled" && !window.confirm(fill(t.cancelConfirm, { plan: license.planName, tenant: license.tenantName }))) {
      return;
    }
    setBusyId(license.id);
    setNotice(null);
    try {
      await updateLicense(license.id, change);
      await done(t.notices.updated);
    } catch (error) {
      setNotice({ kind: "error", text: getApiErrorMessage(error, tx.common.genericError) });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{t.title}</h1>
          <p className="max-w-2xl text-sm text-gray-500">{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <RefreshButton label={ownerTx.refresh} loading={loading} onClick={reload} />
          <button onClick={() => setDialog({ kind: "assign" })} className={ownerPrimaryButton}>
            <Plus className="h-4 w-4" />
            {t.assign}
          </button>
        </div>
      </div>

      {notice && (
        <Notice kind={notice.kind} className="mb-6">
          {notice.text}
        </Notice>
      )}
      {failed && (
        <Notice kind="error" className="mb-6">
          {ownerTx.errors.requestFailed}
        </Notice>
      )}

      {/* Requests */}
      <section className="mb-8 rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-medium text-gray-900">
            {t.requestsTitle}
            {pending.length > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">{pending.length}</span>}
          </h2>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-500">
            <input type="checkbox" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} />
            {t.showResolved}
          </label>
        </div>
        {requests.length === 0 ? (
          <div className="flex items-center justify-center gap-2 px-5 py-8 text-sm text-gray-400">
            <Inbox className="h-4 w-4" />
            {t.noRequests}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">{r.tenantName}</span>
                    <span className="text-sm text-gray-500">→ {r.planName}</span>
                    <LicenseStatusBadge status={r.status} label={tx.common.requestStatuses[r.status]} />
                  </div>
                  <p className="text-xs text-gray-500">
                    {r.seats !== null && <>{fill(t.requestedSeats, { n: r.seats })} · </>}
                    {r.tenantSeats && <>{fill(t.seatsInUse, { used: r.tenantSeats.used })} · </>}
                    {r.requestedBy && <>{fill(t.requestedBy, { name: `${r.requestedBy.name} (${r.requestedBy.email})` })} · </>}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                  {r.message && <p className="mt-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">“{r.message}”</p>}
                  {r.responseNote && <p className="mt-1 text-xs text-gray-500">↳ {r.responseNote}</p>}
                </div>
                {r.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setDialog({ kind: "decline", request: r })}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      {t.decline}
                    </button>
                    <button
                      onClick={() => setDialog({ kind: "approve", request: r })}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {t.approve}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Licenses */}
      <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-medium text-gray-900">
            {t.licensesTitle} <span className="text-gray-400">({licenses.length})</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <select aria-label={t.allTenants} value={tenantFilter} onChange={(e) => setTenantFilter(e.target.value)} className={`${ownerInput} w-auto`}>
              <option value="">{t.allTenants}</option>
              {data.tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name}
                </option>
              ))}
            </select>
            <select
              aria-label={t.allStatuses}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as EffectiveLicenseStatus | "")}
              className={`${ownerInput} w-auto`}
            >
              <option value="">{t.allStatuses}</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {tx.common.statuses[s]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                {[t.table.tenant, t.table.plan, t.table.seats, t.table.period, t.table.status, t.table.actions].map((h) => (
                  <th key={h} className="whitespace-nowrap px-5 py-3 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {licenses.map((l) => {
                const total = seatsInForce.get(l.tenantId) ?? 0;
                const over = l.tenantSeatsUsed - total;
                const closed = l.status === "cancelled";
                const busy = busyId === l.id;
                return (
                  <tr key={l.id} className="border-t border-gray-100">
                    <td className="px-5 py-3 text-gray-900">{l.tenantName}</td>
                    <td className="px-5 py-3">
                      <span className="text-gray-900">{l.planName}</span>
                      <span className="block text-xs text-gray-400">{tx.common.kinds[l.planKind]}</span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      {l.seats === null ? (
                        <span className="text-gray-400">—</span>
                      ) : (
                        <>
                          <span className="text-gray-900">{l.seats}</span>
                          {(l.effectiveStatus === "active" || l.effectiveStatus === "expiring") && (
                            <span className={`block text-xs ${over > 0 ? "text-red-600" : "text-gray-400"}`}>
                              {fill(t.seatsUsed, { used: l.tenantSeatsUsed, total })}
                              {over > 0 && ` · ${fill(t.overLimit, { n: over })}`}
                            </span>
                          )}
                        </>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-xs text-gray-600">
                      {formatDay(l.startsOn, lang)} – {l.endsOn ? formatDay(l.endsOn, lang) : tx.common.noEndDate}
                    </td>
                    <td className="px-5 py-3">
                      <LicenseStatusBadge status={l.effectiveStatus} label={tx.common.statuses[l.effectiveStatus]} />
                    </td>
                    <td className="px-5 py-3">
                      {!closed && (
                        <div className="flex gap-1">
                          <RowAction label={t.edit} disabled={busy} onClick={() => setDialog({ kind: "edit", license: l })}>
                            <Pencil className="h-3.5 w-3.5" />
                          </RowAction>
                          <RowAction label={t.renewYear} disabled={busy} onClick={() => quickUpdate(l, { endsOn: renewedEnd(l.endsOn) })}>
                            <CalendarPlus className="h-3.5 w-3.5" />
                          </RowAction>
                          {l.status === "active" ? (
                            <RowAction label={t.suspend} disabled={busy} onClick={() => quickUpdate(l, { status: "suspended" })}>
                              <Pause className="h-3.5 w-3.5" />
                            </RowAction>
                          ) : (
                            <RowAction label={t.reactivate} disabled={busy} onClick={() => quickUpdate(l, { status: "active" })}>
                              <Play className="h-3.5 w-3.5" />
                            </RowAction>
                          )}
                          <RowAction label={t.cancelLicense} danger disabled={busy} onClick={() => quickUpdate(l, { status: "cancelled" })}>
                            <Ban className="h-3.5 w-3.5" />
                          </RowAction>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && licenses.length === 0 && <p className="px-5 py-10 text-center text-sm text-gray-400">{t.empty}</p>}
        </div>
      </section>

      {(dialog?.kind === "assign" || dialog?.kind === "edit" || dialog?.kind === "approve") && (
        <LicenseDialog
          tx={tx}
          lang={lang}
          mode={dialog.kind}
          license={dialog.kind === "edit" ? dialog.license : undefined}
          request={dialog.kind === "approve" ? dialog.request : undefined}
          plans={data.plans.filter((p) => !p.archived)}
          allPlans={data.plans}
          tenants={data.tenants}
          onClose={() => setDialog(null)}
          onDone={(tenantName) =>
            done(
              dialog.kind === "assign"
                ? fill(t.notices.assigned, { tenant: tenantName })
                : dialog.kind === "approve"
                  ? t.notices.approved
                  : t.notices.updated,
            )
          }
        />
      )}
      {dialog?.kind === "decline" && (
        <DeclineDialog tx={tx} request={dialog.request} onClose={() => setDialog(null)} onDone={() => done(t.notices.declined)} />
      )}
    </>
  );
}

function RowAction({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 disabled:opacity-50 ${
        danger ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-gray-100 hover:text-gray-700"
      }`}
    >
      {children}
    </button>
  );
}

function LicenseDialog({
  tx,
  lang,
  mode,
  license,
  request,
  plans,
  allPlans,
  tenants,
  onClose,
  onDone,
}: {
  tx: LicensingCopy;
  lang: string;
  mode: "assign" | "edit" | "approve";
  license?: OwnerLicense;
  request?: LicenseRequest;
  plans: OwnerPlan[];
  allPlans: OwnerPlan[];
  tenants: TenantSummary[];
  onClose: () => void;
  onDone: (tenantName: string) => void;
}) {
  const t = tx.owner.licenses;
  const f = t.form;
  const [tenantId, setTenantId] = useState(license?.tenantId ?? request?.tenantId ?? "");
  const [planId, setPlanId] = useState(license?.planId ?? request?.planId ?? "");
  const plan = allPlans.find((p) => p.id === planId);
  const [seats, setSeats] = useState(
    String(license?.seats ?? request?.seats ?? plan?.defaultSeats ?? ""),
  );
  const [startsOn, setStartsOn] = useState(license?.startsOn ?? todayIso());
  const [endsOn, setEndsOn] = useState(license?.endsOn ?? "");
  const [notes, setNotes] = useState(license?.notes ?? "");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isAddon = plan?.kind === "addon";
  const title = mode === "edit" ? f.editTitle : mode === "approve" ? t.approveTitle : f.assignTitle;

  const choosePlan = (id: string) => {
    setPlanId(id);
    const next = allPlans.find((p) => p.id === id);
    if (next?.defaultSeats) setSeats(String(next.defaultSeats));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tenantId || !planId) return setError(t.errors.chooseTenantPlan);
    const body = {
      seats: isAddon ? null : seats.trim() === "" ? null : Number(seats),
      startsOn,
      endsOn: endsOn || null,
      notes,
    };
    setSaving(true);
    setError("");
    try {
      if (mode === "edit" && license) await updateLicense(license.id, body);
      else if (mode === "approve" && request) await approveLicenseRequest(request.id, { ...body, note });
      else await assignLicense({ ...body, tenantId, planId });
      onDone(tenants.find((x) => x.id === tenantId)?.name ?? license?.tenantName ?? "");
    } catch (err) {
      // Server messages are precise here (seat limits, dates, archived plans).
      setError(getApiErrorMessage(err, tx.common.genericError));
      setSaving(false);
    }
  };

  const label = "mb-1.5 block text-xs text-gray-500";
  return (
    <OwnerDialog
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={ownerSecondaryButton}>
            {tx.common.cancel}
          </button>
          <button type="submit" form="license-form" disabled={saving} className={ownerPrimaryButton}>
            {mode === "edit" ? f.save : mode === "approve" ? t.approve : f.assign}
          </button>
        </>
      }
    >
      <form id="license-form" onSubmit={submit} noValidate className="space-y-4">
        {request?.message && <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">“{request.message}”</p>}
        <div>
          <label htmlFor="license-tenant" className={label}>{f.tenant}</label>
          <select id="license-tenant" value={tenantId} disabled={mode !== "assign"} onChange={(e) => setTenantId(e.target.value)} className={ownerInput}>
            <option value="">{f.choose}</option>
            {tenants.map((tenant) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.name} ({tenant.user_count})
              </option>
            ))}
            {license && !tenants.some((x) => x.id === license.tenantId) && <option value={license.tenantId}>{license.tenantName}</option>}
          </select>
        </div>
        <div>
          <label htmlFor="license-plan" className={label}>{f.plan}</label>
          <select id="license-plan" value={planId} disabled={mode !== "assign"} onChange={(e) => choosePlan(e.target.value)} className={ownerInput}>
            <option value="">{f.choose}</option>
            {(mode === "assign" ? plans : allPlans).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {tx.common.kinds[p.kind]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="license-seats" className={label}>{f.seats}</label>
          {isAddon ? (
            <p className="text-sm text-gray-500">{f.noSeats}</p>
          ) : (
            <>
              <input
                id="license-seats"
                type="number"
                min={1}
                max={plan?.maxSeats ?? undefined}
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
                className={ownerInput}
              />
              {plan?.maxSeats && <p className="mt-1 text-xs text-gray-400">{fill(tx.common.upToSeats, { n: plan.maxSeats })}</p>}
            </>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="license-start" className={label}>{f.startsOn}</label>
            <input id="license-start" type="date" value={startsOn} onChange={(e) => setStartsOn(e.target.value)} className={ownerInput} />
          </div>
          <div>
            <label htmlFor="license-end" className={label}>{f.endsOn}</label>
            <input id="license-end" type="date" value={endsOn} min={startsOn} onChange={(e) => setEndsOn(e.target.value)} className={ownerInput} />
            <p className="mt-1 text-xs text-gray-400">{endsOn ? formatDay(endsOn, lang) : f.endsOnHint}</p>
          </div>
        </div>
        <div>
          <label htmlFor="license-notes" className={label}>{f.notes}</label>
          <textarea id="license-notes" rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${ownerInput} resize-none`} />
        </div>
        {mode === "approve" && (
          <div>
            <label htmlFor="license-note" className={label}>{t.note}</label>
            <textarea id="license-note" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className={`${ownerInput} resize-none`} />
          </div>
        )}
        {error && <Notice kind="error">{error}</Notice>}
      </form>
    </OwnerDialog>
  );
}

function DeclineDialog({
  tx,
  request,
  onClose,
  onDone,
}: {
  tx: LicensingCopy;
  request: LicenseRequest;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = tx.owner.licenses;
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      await declineLicenseRequest(request.id, note);
      onDone();
    } catch (err) {
      setError(getApiErrorMessage(err, tx.common.genericError));
      setSaving(false);
    }
  };

  return (
    <OwnerDialog
      title={t.declineTitle}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className={ownerSecondaryButton}>
            {tx.common.cancel}
          </button>
          <button onClick={submit} disabled={saving} className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-60">
            {t.decline}
          </button>
        </>
      }
    >
      <p className="mb-4 text-sm text-gray-700">
        {request.tenantName} → {request.planName}
      </p>
      <label htmlFor="decline-note" className="mb-1.5 block text-xs text-gray-500">
        {t.note}
      </label>
      <textarea id="decline-note" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className={`${ownerInput} resize-none`} />
      {error && <Notice kind="error" className="mt-4">{error}</Notice>}
    </OwnerDialog>
  );
}
