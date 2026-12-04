import { ArrowUpRight, BookOpenCheck, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";
import { aboutHelpTranslations } from "@/shared/config/translations/aboutHelp";
import { useLangStore } from "@/shared/stores/langStore";
import { cssVars } from "@/shared/lib/motion";
import { Callout, PageHero } from "@/shared/ui/MarketingBlocks";

export function HelpCenterPage() {
  const { lang } = useLangStore();
  const tx = aboutHelpTranslations[lang].help;

  return (
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      <main>
        <PageHero eyebrow={tx.eyebrow} title={tx.title} subtitle={tx.subtitle} />

        <div className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <aside className="h-fit lg:sticky lg:top-28" data-reveal>
                <div className="panel spot p-8">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                    <BookOpenCheck className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <h2 className="mt-6 text-2xl tracking-[-0.02em] text-ink-1">{tx.gettingStarted}</h2>
                  <p className="mt-3 text-[15px] leading-[1.7] text-ink-3">{tx.gettingStartedDescription}</p>
                </div>
              </aside>

              <section>
                <h2 className="mb-6 text-[1.6rem] tracking-[-0.02em] text-ink-1">{tx.questionsTitle}</h2>
                <div className="border-t border-line">
                  {tx.questions.map((item, i) => (
                    <details
                      key={item.question}
                      data-reveal
                      style={cssVars({ "--d": Math.min(i, 4) })}
                      className="group border-b border-line"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16px] font-medium text-ink-1 transition-colors hover:text-accent-ink [&::-webkit-details-marker]:hidden">
                        <span className="flex gap-4">
                          <span className="num pt-0.5 text-xs text-ink-4">{String(i + 1).padStart(2, "0")}</span>
                          {item.question}
                        </span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink-3 transition-transform duration-300 group-open:rotate-45">
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </summary>
                      <p className="pb-6 pl-9 pr-12 text-[15px] leading-[1.75] text-ink-3">{item.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            </div>

            <Callout
              className="mt-20"
              title={tx.stillNeedHelp}
              description={tx.contactDescription}
              to="/contact"
              action={tx.contact}
            />

            <div className="mt-8 text-center">
              <Link to="/about" className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-accent-ink">
                {tx.about}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <FooterWidget />
    </div>
  );
}
