import { Eye, Layers3, UsersRound } from "lucide-react";

import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";
import { aboutHelpTranslations } from "@/shared/config/translations/aboutHelp";
import { useLangStore } from "@/shared/stores/langStore";
import { cssVars } from "@/shared/lib/motion";
import { MaskLines } from "@/shared/ui/Kinetic";
import { Callout, CalloutLink, PageHero } from "@/shared/ui/MarketingBlocks";

const principleIcons = [Layers3, Eye, UsersRound];

export function AboutPage() {
  const { lang } = useLangStore();
  const tx = aboutHelpTranslations[lang].about;

  return (
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      <main>
        <PageHero eyebrow={tx.eyebrow} title={tx.title} subtitle={tx.subtitle} />

        {/* Mission: editorial split */}
        <section className="px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20" data-reveal="mask">
            <div>
              <p className="kicker mb-5">
                <b>01</b>
                {tx.missionTitle}
              </p>
            </div>
            <p className="font-display text-[clamp(1.5rem,2.8vw,2.35rem)] font-medium leading-[1.3] tracking-[-0.02em] text-ink-1">
              <MaskLines lines={[tx.missionDescription]} />
            </p>
          </div>
        </section>

        {/* Principles */}
        <section className="border-y border-line bg-surface-1 px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12" data-reveal="mask">
              <p className="kicker mb-5">
                <b>02</b>
              </p>
              <h2 className="display-lg max-w-3xl text-ink-1">
                <MaskLines lines={[tx.principlesTitle]} />
              </h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
              {tx.principles.map((principle, index) => {
                const Icon = principleIcons[index];
                return (
                  <article
                    key={principle.title}
                    data-reveal
                    style={cssVars({ "--d": index })}
                    className="spot group relative flex min-h-[260px] flex-col bg-[var(--bg)] p-8"
                  >
                    <div className="flex items-start justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong text-ink-1 transition-colors group-hover:text-accent-ink">
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <span className="num text-xs text-ink-4">0{index + 1}</span>
                    </div>
                    <h3 className="mt-auto pt-10 text-lg text-ink-1">{principle.title}</h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.7] text-ink-3">{principle.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <div className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Callout
              title={tx.ctaTitle}
              description={tx.ctaDescription}
              to="/contact"
              action={tx.contact}
              secondary={<CalloutLink to="/help">{tx.help}</CalloutLink>}
            />
          </div>
        </div>
      </main>
      <FooterWidget />
    </div>
  );
}
