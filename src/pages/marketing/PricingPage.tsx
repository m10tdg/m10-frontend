import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";
import type { PublicPlan } from "@/entities/licensing";
import { listPublicPlans } from "@/features/licensing/api";
import { formatPrice, localeOf } from "@/features/licensing/format";
import { fill } from "@/features/browseEmAll/format";
import { marketingTranslations, type MarketingCopy } from "@/shared/config/translations/marketing";
import { useLangStore } from "@/shared/stores/langStore";

type PricingCopy = MarketingCopy["pricing"];

// Base plans side by side: as many columns as plans, at most three.
const GRID_COLUMNS = ["", "lg:grid-cols-1 max-w-md mx-auto", "lg:grid-cols-2 max-w-4xl mx-auto", "lg:grid-cols-3"];

/** What a plan includes: its limits first, then the features the owner listed. */
function planHighlights(plan: PublicPlan, tx: PricingCopy, lang: string): string[] {
  const n = (value: number) => value.toLocaleString(localeOf(lang));
  const limits =
    plan.kind === "base"
      ? [plan.maxSeats ? fill(tx.upToSeats, { n: n(plan.maxSeats) }) : tx.unlimitedSeats]
      : [];
  if (plan.monthlyTestRuns) limits.push(fill(tx.testRuns, { n: n(plan.monthlyTestRuns) }));
  else if (plan.kind === "base") limits.push(tx.unlimitedRuns);
  return [...limits, ...plan.features];
}

function Price({ plan, tx, lang, large = false }: { plan: PublicPlan; tx: PricingCopy; lang: string; large?: boolean }) {
  const price = formatPrice(plan.priceCents, plan.currency, lang);
  return (
    <p className={`font-semibold text-gray-950 ${large ? "mt-6 text-3xl" : "mt-3 text-lg"}`}>
      {price ?? tx.customPricing}
      {price && (
        <span className={`ml-1 font-normal text-gray-500 ${large ? "text-base" : "text-sm"}`}>
          {plan.billingPeriod === "annual" ? tx.perYear : tx.perMonth}
        </span>
      )}
    </p>
  );
}

export function PricingPage() {
  const { lang } = useLangStore();
  const tx = marketingTranslations[lang].pricing;
  const [plans, setPlans] = useState<PublicPlan[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    let current = true;
    listPublicPlans()
      .then((items) => {
        if (!current) return;
        setPlans(items);
        setFailed(false);
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, []);
  useEffect(load, [load]);

  const basePlans = plans?.filter((p) => p.kind === "base") ?? [];
  const addons = plans?.filter((p) => p.kind === "addon") ?? [];

  return (
    <div className="min-h-screen bg-surface-bg font-sans">
      <NavbarWidget />
      <main>
        <section className="bg-white px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">{tx.eyebrow}</p>
              <h1 className="text-4xl font-semibold tracking-tight text-gray-950 sm:text-5xl">{tx.title}</h1>
              <p className="mt-5 text-lg leading-8 text-gray-600">{tx.subtitle}</p>
            </div>

            {/* Plans */}
            {failed && !plans ? (
              <div className="mx-auto mt-14 max-w-xl rounded-2xl border border-gray-200 p-8 text-center">
                <p className="text-gray-600">{tx.loadError}</p>
                <button
                  onClick={() => {
                    setFailed(false);
                    load();
                  }}
                  className="mt-4 cursor-pointer text-sm font-medium text-blue-700 hover:text-blue-900"
                >
                  {tx.retry}
                </button>
              </div>
            ) : !plans ? (
              <div className="mt-14 grid gap-6 lg:grid-cols-3" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-96 animate-pulse rounded-3xl bg-gray-100" />
                ))}
              </div>
            ) : basePlans.length === 0 && addons.length === 0 ? (
              <div className="mx-auto mt-14 max-w-xl rounded-2xl border border-gray-200 p-8 text-center text-gray-600">
                {tx.empty}
              </div>
            ) : (
              basePlans.length > 0 && (
                <div className={`mt-14 grid gap-6 ${GRID_COLUMNS[Math.min(basePlans.length, 3)]}`}>
                  {basePlans.map((plan) => (
                    <article
                      key={plan.id}
                      className={`relative flex flex-col rounded-3xl border bg-white p-7 sm:p-8 ${
                        plan.isPopular
                          ? "border-blue-600 shadow-xl shadow-blue-600/10 ring-1 ring-blue-600"
                          : "border-gray-200 shadow-sm"
                      }`}
                    >
                      {plan.isPopular && (
                        <span className="absolute -top-3 left-7 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                          {tx.popular}
                        </span>
                      )}
                      <h2 className="text-xl font-semibold text-gray-950">{plan.name}</h2>
                      {plan.description && <p className="mt-2 text-sm leading-6 text-gray-600">{plan.description}</p>}
                      <Price plan={plan} tx={tx} lang={lang} large />
                      <ul className="mt-6 flex-1 space-y-3">
                        {planHighlights(plan, tx, lang).map((feature, i) => (
                          <li key={i} className="flex gap-3 text-sm leading-6 text-gray-700">
                            <Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Link
                        to="/contact"
                        className={`mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                          plan.isPopular
                            ? "bg-blue-600 text-white hover:bg-blue-500"
                            : "border border-gray-200 text-gray-900 hover:bg-gray-50"
                        }`}
                      >
                        {tx.contactSales}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </article>
                  ))}
                </div>
              )
            )}

            {/* Add-ons */}
            {addons.length > 0 && (
              <section className="mt-20">
                <div className="mx-auto max-w-2xl text-center">
                  <h2 className="text-3xl font-semibold tracking-tight text-gray-950">{tx.addonsTitle}</h2>
                  <p className="mt-3 text-gray-600">{tx.addonsSubtitle}</p>
                </div>
                <div className="mt-10 grid gap-6 md:grid-cols-3">
                  {addons.map((addon) => (
                    <article key={addon.id} className="rounded-2xl border border-gray-200 bg-gray-50/60 p-6">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-700 ring-1 ring-gray-200">
                          <Plus className="h-4 w-4" />
                        </span>
                        <h3 className="font-semibold text-gray-950">{addon.name}</h3>
                      </div>
                      <Price plan={addon} tx={tx} lang={lang} />
                      {addon.description && <p className="mt-3 text-sm leading-6 text-gray-600">{addon.description}</p>}
                      <ul className="mt-4 space-y-2">
                        {planHighlights(addon, tx, lang).map((feature, i) => (
                          <li key={i} className="flex gap-2.5 text-sm text-gray-700">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* CTA */}
            <section className="mt-20 flex flex-col justify-between gap-6 rounded-3xl bg-gray-950 p-8 text-white sm:flex-row sm:items-center sm:p-10">
              <div>
                <h2 className="text-2xl font-semibold">{tx.ctaTitle}</h2>
                <p className="mt-2 max-w-2xl leading-7 text-gray-300">{tx.ctaDescription}</p>
              </div>
              <Link
                to="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                {tx.contactSales}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>

            <div className="mt-8 text-center">
              <Link to="/features" className="text-sm font-medium text-blue-700 hover:text-blue-900">
                {tx.seeFeatures}
              </Link>
            </div>
          </div>
        </section>
      </main>
      <FooterWidget />
    </div>
  );
}
