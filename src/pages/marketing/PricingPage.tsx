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
import { cssVars } from "@/shared/lib/motion";
import { Callout, PageHero } from "@/shared/ui/MarketingBlocks";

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
    <p className={`flex items-baseline gap-1.5 text-ink-1 ${large ? "mt-7" : "mt-3"}`}>
      <span className={price ? `num font-medium tracking-[-0.03em] ${large ? "text-[2.6rem] leading-none" : "text-xl"}` : `font-display font-semibold ${large ? "text-[1.9rem] leading-none" : "text-lg"}`}>
        {price ?? tx.customPricing}
      </span>
      {price && (
        <span className={`text-ink-4 ${large ? "text-[15px]" : "text-sm"}`}>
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
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      <main>
        <PageHero eyebrow={tx.eyebrow} title={tx.title} subtitle={tx.subtitle} align="center" />

        <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {/* Plans */}
            {failed && !plans ? (
              <div className="panel mx-auto max-w-xl p-8 text-center">
                <p className="text-ink-3">{tx.loadError}</p>
                <button
                  onClick={() => {
                    setFailed(false);
                    load();
                  }}
                  className="btn btn-ghost btn-sm mt-5"
                >
                  {tx.retry}
                </button>
              </div>
            ) : !plans ? (
              <div className="grid gap-5 lg:grid-cols-3" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="panel h-[28rem] animate-pulse !bg-surface-2" />
                ))}
              </div>
            ) : basePlans.length === 0 && addons.length === 0 ? (
              <div className="panel mx-auto max-w-xl p-8 text-center text-ink-3">{tx.empty}</div>
            ) : (
              basePlans.length > 0 && (
                <div className={`grid gap-5 ${GRID_COLUMNS[Math.min(basePlans.length, 3)]}`}>
                  {basePlans.map((plan, i) => (
                    <article
                      key={plan.id}
                      data-reveal
                      style={cssVars({ "--d": i })}
                      className={`panel spot relative flex flex-col p-8 ${
                        plan.isPopular
                          ? "!border-accent shadow-[0_0_0_1px_var(--accent),var(--shadow-lift)] lg:-my-3 lg:py-11"
                          : "panel-hover"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="font-display text-[1.35rem] font-semibold tracking-[-0.02em] text-ink-1">{plan.name}</h2>
                        {plan.isPopular && (
                          <span className="chip shrink-0" style={cssVars({ "--chip": "var(--accent-ink)" })}>
                            {tx.popular}
                          </span>
                        )}
                      </div>
                      {plan.description && <p className="mt-2.5 text-[14.5px] leading-[1.65] text-ink-3">{plan.description}</p>}
                      <Price plan={plan} tx={tx} lang={lang} large />
                      <div className="my-7 h-px bg-line" />
                      <ul className="flex-1 space-y-3.5">
                        {planHighlights(plan, tx, lang).map((feature, j) => (
                          <li key={j} className="flex gap-3 text-[14.5px] leading-[1.55] text-ink-2">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--signal-pass)_14%,transparent)] text-pass">
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Link
                        to="/contact"
                        className={`btn mt-9 h-12 w-full text-[15px] ${plan.isPopular ? "btn-primary" : "btn-ghost"}`}
                      >
                        {tx.contactSales}
                        <ArrowRight className="btn-arrow h-4 w-4" />
                      </Link>
                    </article>
                  ))}
                </div>
              )
            )}

            {/* Add-ons */}
            {addons.length > 0 && (
              <section className="mt-24">
                <div className="mb-10 grid gap-4 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
                  <div>
                    <p className="kicker mb-4">
                      <b>+</b>
                    </p>
                    <h2 className="display-lg text-ink-1">{tx.addonsTitle}</h2>
                  </div>
                  <p className="max-w-xl text-[16px] leading-[1.7] text-ink-3">{tx.addonsSubtitle}</p>
                </div>
                <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
                  {addons.map((addon, i) => (
                    <article
                      key={addon.id}
                      data-reveal
                      style={cssVars({ "--d": i })}
                      className="spot relative bg-surface-1 p-7"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong text-accent-ink">
                          <Plus className="h-4 w-4" />
                        </span>
                        <h3 className="text-[16px] text-ink-1">{addon.name}</h3>
                      </div>
                      <Price plan={addon} tx={tx} lang={lang} />
                      {addon.description && <p className="mt-3 text-[14.5px] leading-[1.65] text-ink-3">{addon.description}</p>}
                      <ul className="mt-5 space-y-2.5">
                        {planHighlights(addon, tx, lang).map((feature, j) => (
                          <li key={j} className="flex gap-2.5 text-[14px] text-ink-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-pass" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>
            )}

            <Callout
              className="mt-24"
              title={tx.ctaTitle}
              description={tx.ctaDescription}
              to="/contact"
              action={tx.contactSales}
            />

            <div className="mt-8 text-center">
              <Link to="/features" className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-accent-ink">
                {tx.seeFeatures}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <FooterWidget />
    </div>
  );
}
