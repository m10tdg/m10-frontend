import { ArrowUpRight, LockKeyhole, ShieldCheck, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";
import { legalTranslations, type LegalPageCopy } from "@/shared/config/translations/legal";
import { useLangStore } from "@/shared/stores/langStore";
import { cssVars } from "@/shared/lib/motion";
import { Callout, PageHero } from "@/shared/ui/MarketingBlocks";

interface LegalLayoutProps {
  copy: LegalPageCopy;
  icon: LucideIcon;
  relatedTo: string;
}

const anchor = (i: number) => `section-${i + 1}`;

function LegalLayout({ copy, icon: Icon, relatedTo }: LegalLayoutProps) {
  return (
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      <main>
        <PageHero
          eyebrow={copy.eyebrow}
          title={copy.title}
          subtitle={copy.subtitle}
          icon={<Icon className="h-5 w-5" strokeWidth={1.75} />}
          narrow
        />

        <div className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[220px_1fr]">
            {/* Table of contents */}
            <nav className="hidden lg:block" aria-label={copy.title}>
              <ol className="sticky top-28 space-y-1 border-l border-line">
                {copy.sections.map((section, i) => (
                  <li key={section.title}>
                    <a
                      href={`#${anchor(i)}`}
                      className="-ml-px flex gap-3 border-l border-transparent py-1.5 pl-4 text-[13.5px] leading-snug text-ink-3 transition-colors hover:border-ink-1 hover:text-ink-1"
                    >
                      <span className="num text-ink-4">{String(i + 1).padStart(2, "0")}</span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {/* Document */}
            <div className="max-w-3xl">
              <div className="divide-y divide-line border-y border-line">
                {copy.sections.map((section, i) => (
                  <section
                    key={section.title}
                    id={anchor(i)}
                    data-reveal
                    style={cssVars({ "--d": Math.min(i, 3) })}
                    className="scroll-mt-24 grid gap-4 py-9 sm:grid-cols-[3rem_1fr]"
                  >
                    <span className="num pt-1.5 text-xs text-ink-4">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h2 className="text-[1.4rem] tracking-[-0.015em] text-ink-1">{section.title}</h2>
                      {section.items && (
                        <ul className="mt-5 space-y-3">
                          {section.items.map((item) => (
                            <li key={item} className="flex gap-3 text-[15.5px] leading-[1.7] text-ink-2">
                              <span className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-accent" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                      {section.paragraphs?.map((paragraph) => (
                        <p key={paragraph} className="mt-4 text-[15.5px] leading-[1.75] text-ink-2">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              <Link
                to={relatedTo}
                className="group mt-8 inline-flex items-center gap-1.5 text-[15px] font-medium text-accent-ink"
              >
                {copy.related}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-20 max-w-6xl">
            <Callout
              title={copy.contactTitle}
              description={copy.contactDescription}
              to="/contact"
              action={copy.contact}
            />
          </div>
        </div>
      </main>
      <FooterWidget />
    </div>
  );
}

export function PrivacyPage() {
  const { lang } = useLangStore();
  return <LegalLayout copy={legalTranslations[lang].privacy} icon={LockKeyhole} relatedTo="/security" />;
}

export function SecurityPage() {
  const { lang } = useLangStore();
  return <LegalLayout copy={legalTranslations[lang].security} icon={ShieldCheck} relatedTo="/privacy" />;
}
