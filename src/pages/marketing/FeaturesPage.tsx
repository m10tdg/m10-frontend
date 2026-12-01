import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { CtaBannerWidget } from "@/pages/home/components/cta-banner";
import { FeaturesWidget } from "@/pages/home/components/features";
import { FooterWidget } from "@/pages/home/components/footer";
import { InnovationWidget } from "@/pages/home/components/innovation";
import { NavbarWidget } from "@/pages/home/components/navbar";
import { TestTypesWidget } from "@/pages/home/components/test-types";
import { marketingTranslations } from "@/shared/config/translations/marketing";
import { useLangStore } from "@/shared/stores/langStore";

export function FeaturesPage() {
  const { lang } = useLangStore();
  const tx = marketingTranslations[lang].features;

  return (
    <div className="min-h-screen bg-surface-bg font-sans">
      <NavbarWidget />
      <main>
        <section className="border-b border-gray-100 bg-white px-4 pb-4 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
              {tx.eyebrow}
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-gray-950 sm:text-5xl">
              {tx.title}
            </h1>
            <p className="mt-5 text-lg leading-8 text-gray-600">{tx.subtitle}</p>
            <Link
              to="/pricing"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              {tx.seePricing}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
        <FeaturesWidget />
        <InnovationWidget />
        <TestTypesWidget />
        <CtaBannerWidget />
      </main>
      <FooterWidget />
    </div>
  );
}
