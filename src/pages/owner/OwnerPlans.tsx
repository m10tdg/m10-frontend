import { useState, type FormEvent, type ReactNode } from "react";
import { Archive, ArchiveRestore, Check, Package, Pencil, Plus, Star, Trash2 } from "lucide-react";

import type { OwnerPlan, PlanInput, PlanKind, BillingPeriod } from "@/entities/licensing";
import { deletePlan, listPlans, savePlan } from "@/features/owner/api";
import { formatPrice } from "@/features/licensing/format";
import { fill } from "@/features/browseEmAll/format";
import { getApiErrorStatus } from "@/shared/lib/apiError";
import { licensingTranslations, type LicensingCopy } from "@/shared/config/translations/licensing";
import { ownerTranslations } from "@/shared/config/translations/owner";
import { useLangStore } from "@/shared/stores/langStore";
import { Notice } from "@/pages/owner/components/Notice";
import { OwnerDialog } from "@/pages/owner/components/OwnerDialog";
import { ownerInput, ownerPrimaryButton, ownerSecondaryButton } from "@/pages/owner/components/ownerStyles";
import { RefreshButton } from "@/pages/owner/components/RefreshButton";
import { useOwnerResource } from "@/pages/owner/useOwnerResource";

const NO_PLANS: OwnerPlan[] = [];

interface PlanForm {
  name: string;
  code: string;
  description: string;
  kind: PlanKind;
  features: string;
  defaultSeats: string;
  maxSeats: string;
  monthlyTestRuns: string;
  price: string;
  currency: string;
  billingPeriod: BillingPeriod;
  isPublic: boolean;
  isPopular: boolean;
  sortOrder: string;
}

const EMPTY_FORM: PlanForm = {
  name: "",
  code: "",
  description: "",
  kind: "base",
  features: "",
  defaultSeats: "5",
  maxSeats: "",
  monthlyTestRuns: "",
  price: "",
  currency: "USD",
  billingPeriod: "monthly",
  isPublic: true,
  isPopular: false,
  sortOrder: "0",
};

function toForm(plan: OwnerPlan): PlanForm {
  return {
    name: plan.name,
    code: plan.code,
    description: plan.description,
    kind: plan.kind,
    features: plan.features.join("\n"),
    defaultSeats: plan.defaultSeats?.toString() ?? "",
    maxSeats: plan.maxSeats?.toString() ?? "",
    monthlyTestRuns: plan.monthlyTestRuns?.toString() ?? "",
    price: plan.priceCents === null ? "" : (plan.priceCents / 100).toFixed(2),
    currency: plan.currency,
    billingPeriod: plan.billingPeriod,
    isPublic: plan.isPublic,
    isPopular: plan.isPopular,
    sortOrder: String(plan.sortOrder),
  };
}

const count = (value: string) => (value.trim() === "" ? null : Number(value));

export function OwnerPlansPage() {
  const { lang } = useLangStore();
  const ownerTx = ownerTranslations[lang];
  const tx = licensingTranslations[lang];
  const t = tx.owner.plans;
  const { data: plans, loading, failed, reload } = useOwnerResource(listPlans, NO_PLANS);
  const [editing, setEditing] = useState<OwnerPlan | "new" | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const current = plans.filter((p) => !p.archived);
  const archived = plans.filter((p) => p.archived);

  const runAction = async (plan: OwnerPlan, action: "archive" | "restore" | "delete") => {
    if (action === "delete" && !window.confirm(fill(t.deleteConfirm, { name: plan.name }))) return;
    setBusyId(plan.id);
    setNotice(null);
    try {
      if (action === "delete") await deletePlan(plan.id);
      else await savePlan({ archived: action === "archive" }, plan.id);
      const message = action === "delete" ? t.notices.deleted : action === "archive" ? t.notices.archived : t.notices.restored;
      setNotice({ kind: "success", text: fill(message, { name: plan.name }) });
      await reload();
    } catch (error) {
      setNotice({ kind: "error", text: getApiErrorStatus(error) === 409 ? t.errors.inUse : tx.common.genericError });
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
          <button onClick={() => setEditing("new")} className={ownerPrimaryButton}>
            <Plus className="h-4 w-4" />
            {t.newPlan}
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

      {!loading && !failed && current.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-gray-300" />
          <p className="text-sm text-gray-500">{t.empty}</p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {current.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            tx={tx}
            lang={lang}
            busy={busyId === plan.id}
            onEdit={() => setEditing(plan)}
            onArchive={() => runAction(plan, "archive")}
            onDelete={() => runAction(plan, "delete")}
          />
        ))}
      </div>

      {archived.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-sm font-medium text-gray-500">{t.archivedTitle}</h2>
          <div className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
            {archived.map((plan) => (
              <div key={plan.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div>
                  <p className="text-sm text-gray-700">{plan.name}</p>
                  <p className="text-xs text-gray-400">
                    {tx.common.kinds[plan.kind]} · {fill(t.licenses, { n: plan.activeLicenses })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => runAction(plan, "restore")}
                    disabled={busyId === plan.id}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50"
                  >
                    <ArchiveRestore className="h-3.5 w-3.5" />
                    {t.restore}
                  </button>
                  <button
                    onClick={() => runAction(plan, "delete")}
                    disabled={busyId === plan.id}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-100 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {editing && (
        <PlanDialog
          tx={tx}
          plan={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={async (plan, created) => {
            setEditing(null);
            setNotice({ kind: "success", text: fill(created ? t.notices.created : t.notices.saved, { name: plan.name }) });
            await reload();
          }}
        />
      )}
    </>
  );
}

function PlanCard({
  plan,
  tx,
  lang,
  busy,
  onEdit,
  onArchive,
  onDelete,
}: {
  plan: OwnerPlan;
  tx: LicensingCopy;
  lang: string;
  busy: boolean;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  const t = tx.owner.plans;
  const price = formatPrice(plan.priceCents, plan.currency, lang);
  return (
    <article
      className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm ${plan.isPopular ? "border-blue-300" : "border-gray-200"}`}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h3 className="text-base font-medium text-gray-900">{plan.name}</h3>
        <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{tx.common.kinds[plan.kind]}</span>
        {plan.isPopular && (
          <span className="flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
            <Star className="h-3 w-3" />
            {tx.common.popular}
          </span>
        )}
        {!plan.isPublic && <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs text-amber-700">{t.private}</span>}
      </div>
      <p className="mb-3 text-xs text-gray-400">{plan.code}</p>
      <p className="mb-3 text-xl font-semibold text-gray-900">
        {price ?? tx.common.customPricing}
        {price && <span className="ml-1 text-sm font-normal text-gray-500">{tx.common.per[plan.billingPeriod]}</span>}
      </p>
      {plan.description && <p className="mb-3 text-sm text-gray-600">{plan.description}</p>}
      <ul className="mb-4 space-y-1 text-sm text-gray-600">
        {plan.kind === "base" && (
          <li className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
            {plan.maxSeats ? fill(tx.common.upToSeats, { n: plan.maxSeats }) : fill(tx.common.seats, { n: tx.common.unlimited })}
          </li>
        )}
        <li className="flex gap-2">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
          {plan.monthlyTestRuns ? fill(tx.common.testRuns, { n: plan.monthlyTestRuns.toLocaleString() }) : tx.common.unlimitedRuns}
        </li>
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-100 pt-4">
        <span className="text-xs text-gray-500">{fill(t.licenses, { n: plan.activeLicenses })}</span>
        <div className="flex gap-1">
          <IconAction label={tx.owner.licenses.edit} onClick={onEdit} disabled={busy}>
            <Pencil className="h-3.5 w-3.5" />
          </IconAction>
          <IconAction label={t.archive} onClick={onArchive} disabled={busy}>
            <Archive className="h-3.5 w-3.5" />
          </IconAction>
          {plan.activeLicenses === 0 && (
            <IconAction label={t.delete} onClick={onDelete} disabled={busy} danger>
              <Trash2 className="h-3.5 w-3.5" />
            </IconAction>
          )}
        </div>
      </div>
    </article>
  );
}

function IconAction({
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

function PlanDialog({
  tx,
  plan,
  onClose,
  onSaved,
}: {
  tx: LicensingCopy;
  plan: OwnerPlan | null;
  onClose: () => void;
  onSaved: (plan: OwnerPlan, created: boolean) => void;
}) {
  const t = tx.owner.plans;
  const f = t.fields;
  const [form, setForm] = useState<PlanForm>(plan ? toForm(plan) : EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof PlanForm>(key: K, value: PlanForm[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError(t.errors.nameRequired);
    const priceValue = form.price.trim().replace(",", ".");
    if (priceValue && !/^\d+(\.\d{1,2})?$/.test(priceValue)) return setError(t.errors.price);
    const defaultSeats = form.kind === "base" ? count(form.defaultSeats) : null;
    const maxSeats = form.kind === "base" ? count(form.maxSeats) : null;
    if (defaultSeats && maxSeats && defaultSeats > maxSeats) return setError(t.errors.seatRange);

    const input: PlanInput = {
      name: form.name.trim(),
      ...(form.code.trim() ? { code: form.code.trim().toLowerCase() } : {}),
      description: form.description.trim(),
      kind: form.kind,
      features: form.features.split("\n").map((line) => line.trim()).filter(Boolean),
      defaultSeats,
      maxSeats,
      monthlyTestRuns: count(form.monthlyTestRuns),
      priceCents: priceValue ? Math.round(Number(priceValue) * 100) : null,
      currency: form.currency.trim().toUpperCase() || "USD",
      billingPeriod: form.billingPeriod,
      isPublic: form.isPublic,
      isPopular: form.isPopular,
      sortOrder: Number(form.sortOrder) || 0,
    };
    setSaving(true);
    setError("");
    try {
      // Only send the kind when it changes: it is locked once tenants hold the plan.
      const body: Partial<PlanInput> = { ...input };
      if (plan && plan.kind === input.kind) delete body.kind;
      onSaved(await savePlan(body, plan?.id), !plan);
    } catch (err) {
      const status = getApiErrorStatus(err);
      setError(
        status === 409
          ? plan && plan.kind !== form.kind
            ? t.errors.kindLocked
            : t.errors.codeTaken
          : tx.common.genericError,
      );
      setSaving(false);
    }
  };

  const label = "mb-1.5 block text-xs text-gray-500";
  const hint = "mt-1 text-xs text-gray-400";

  return (
    <OwnerDialog
      wide
      title={plan ? t.editPlan : t.newPlan}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={ownerSecondaryButton}>
            {tx.common.cancel}
          </button>
          <button type="submit" form="plan-form" disabled={saving} className={ownerPrimaryButton}>
            {plan ? t.save : t.create}
          </button>
        </>
      }
    >
      <form id="plan-form" onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="plan-name" className={label}>{f.name}</label>
            <input id="plan-name" autoFocus maxLength={120} value={form.name} onChange={(e) => set("name", e.target.value)} className={ownerInput} />
          </div>
          <div>
            <label htmlFor="plan-code" className={label}>{f.code}</label>
            <input id="plan-code" maxLength={60} value={form.code} onChange={(e) => set("code", e.target.value)} className={ownerInput} />
            <p className={hint}>{f.codeHint}</p>
          </div>
        </div>
        <div>
          <label htmlFor="plan-description" className={label}>{f.description}</label>
          <textarea
            id="plan-description"
            rows={2}
            maxLength={1000}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className={`${ownerInput} resize-none`}
          />
        </div>
        <div>
          <p className={label}>{f.kind}</p>
          <div className="grid grid-cols-2 gap-2">
            {(["base", "addon"] as const).map((kind) => (
              <label
                key={kind}
                className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-sm ${form.kind === kind ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}
              >
                <input type="radio" className="sr-only" checked={form.kind === kind} onChange={() => set("kind", kind)} />
                {tx.common.kinds[kind]}
              </label>
            ))}
          </div>
          <p className={hint}>{f.kindHint}</p>
        </div>
        {form.kind === "base" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="plan-default-seats" className={label}>{f.defaultSeats}</label>
              <input id="plan-default-seats" type="number" min={1} value={form.defaultSeats} onChange={(e) => set("defaultSeats", e.target.value)} className={ownerInput} />
            </div>
            <div>
              <label htmlFor="plan-max-seats" className={label}>{f.maxSeats}</label>
              <input id="plan-max-seats" type="number" min={1} value={form.maxSeats} onChange={(e) => set("maxSeats", e.target.value)} className={ownerInput} />
              <p className={hint}>{f.emptyUnlimited}</p>
            </div>
          </div>
        )}
        <div>
          <label htmlFor="plan-runs" className={label}>{f.monthlyTestRuns}</label>
          <input id="plan-runs" type="number" min={1} value={form.monthlyTestRuns} onChange={(e) => set("monthlyTestRuns", e.target.value)} className={ownerInput} />
          <p className={hint}>{f.emptyUnlimited}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="plan-price" className={label}>{f.price}</label>
            <input id="plan-price" inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="49.00" className={ownerInput} />
            <p className={hint}>{f.priceHint}</p>
          </div>
          <div>
            <label htmlFor="plan-currency" className={label}>{f.currency}</label>
            <input id="plan-currency" maxLength={3} value={form.currency} onChange={(e) => set("currency", e.target.value)} className={ownerInput} />
          </div>
          <div>
            <label htmlFor="plan-period" className={label}>{f.billingPeriod}</label>
            <select id="plan-period" value={form.billingPeriod} onChange={(e) => set("billingPeriod", e.target.value as BillingPeriod)} className={ownerInput}>
              <option value="monthly">{tx.common.periods.monthly}</option>
              <option value="annual">{tx.common.periods.annual}</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="plan-features" className={label}>{f.features}</label>
          <textarea
            id="plan-features"
            rows={5}
            value={form.features}
            onChange={(e) => set("features", e.target.value)}
            className={`${ownerInput} resize-y`}
          />
          <p className={hint}>{f.featuresHint}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.isPublic} onChange={(e) => set("isPublic", e.target.checked)} className="mt-0.5" />
            <span>
              {f.isPublic}
              <span className="block text-xs text-gray-400">{f.isPublicHint}</span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.isPopular} onChange={(e) => set("isPopular", e.target.checked)} className="mt-0.5" />
            {f.isPopular}
          </label>
        </div>
        <div className="w-40">
          <label htmlFor="plan-order" className={label}>{f.sortOrder}</label>
          <input id="plan-order" type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={ownerInput} />
        </div>
        {error && <Notice kind="error">{error}</Notice>}
      </form>
    </OwnerDialog>
  );
}
