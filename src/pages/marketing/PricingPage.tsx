import { ArrowRight, Check, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";
import { marketingTranslations } from "@/shared/config/translations/marketing";
import { useLangStore } from "@/shared/stores/langStore";

export function PricingPage() {
  const { lang } = useLangStore();
  const tx = marketingTranslations[lang].pricing;

  return (
    <div className="min-h-screen bg-surface-bg font-sans">
      <NavbarWidget />
      <main>
        <section className="bg-white px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
                {tx.eyebrow}
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-gray-950 sm:text-5xl">
                {tx.title}
              </h1>
              <p className="mt-5 text-lg leading-8 text-gray-600">{tx.subtitle}</p>
            </div>

            {/* Plans */}
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {tx.plans.map((plan) => (
                <article
                  key={plan.name}
                  className={`relative flex flex-col rounded-3xl border bg-white p-7 sm:p-8 ${
                    plan.popular
                      ? "border-blue-600 shadow-xl shadow-blue-600/10 ring-1 ring-blue-600"
                      : "border-gray-200 shadow-sm"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3 left-7 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                      {tx.popular}
                    </span>
                  )}
                  <h2 className="text-xl font-semibold text-gray-950">{plan.name}</h2>
                  <p className="mt-2 text-sm leading-6 text-gray-600">{plan.description}</p>
                  <p className="mt-6 text-2xl font-semibold text-gray-950">{tx.customPricing}</p>
                  <ul className="mt-6 flex-1 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-3 text-sm leading-6 text-gray-700">
                        <Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/contact"
                    className={`mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                      plan.popular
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

            {/* Add-ons */}
            <section className="mt-20">
              <div className="mx-auto max-w-2xl text-center">
                <h2 className="text-3xl font-semibold tracking-tight text-gray-950">{tx.addonsTitle}</h2>
                <p className="mt-3 text-gray-600">{tx.addonsSubtitle}</p>
              </div>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {tx.addons.map((addon) => (
                  <article key={addon.name} className="rounded-2xl border border-gray-200 bg-gray-50/60 p-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-700 ring-1 ring-gray-200">
                        <Plus className="h-4 w-4" />
                      </span>
                      <h3 className="font-semibold text-gray-950">{addon.name}</h3>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-gray-600">{addon.description}</p>
                    <ul className="mt-4 space-y-2">
                      {addon.features.map((feature) => (
                        <li key={feature} className="flex gap-2.5 text-sm text-gray-700">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>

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
