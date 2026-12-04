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
import { PageHero } from "@/shared/ui/MarketingBlocks";

export function FeaturesPage() {
  const { lang } = useLangStore();
  const tx = marketingTranslations[lang].features;

  return (
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      <main>
        <PageHero
          eyebrow={tx.eyebrow}
          title={tx.title}
          subtitle={tx.subtitle}
          align="center"
          actions={
            <Link to="/pricing" className="btn btn-primary h-12 px-6 text-base">
              {tx.seePricing}
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
          }
        />
        <FeaturesWidget />
        <InnovationWidget />
        <TestTypesWidget />
        <CtaBannerWidget />
      </main>
      <FooterWidget />
    </div>
  );
}
