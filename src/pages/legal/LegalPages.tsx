import { ArrowRight, LockKeyhole, ShieldCheck, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";
import { legalTranslations, type LegalPageCopy } from "@/shared/config/translations/legal";
import { useLangStore } from "@/shared/stores/langStore";

interface LegalLayoutProps {
  copy: LegalPageCopy;
  icon: LucideIcon;
  relatedTo: string;
}

function LegalLayout({ copy, icon: Icon, relatedTo }: LegalLayoutProps) {
  return (
    <div className="min-h-screen bg-surface-bg font-sans">
      <NavbarWidget />
      <main>
        <section className="bg-white px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-4xl">
            <span className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Icon className="h-6 w-6" />
            </span>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
              {copy.eyebrow}
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-gray-950 sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-5 text-lg leading-8 text-gray-600">{copy.subtitle}</p>

            <div className="mt-12 space-y-6">
              {copy.sections.map((section) => (
                <section
                  key={section.title}
                  className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-7"
                >
                  <h2 className="text-xl font-semibold text-gray-950">{section.title}</h2>
                  {section.items && (
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-gray-600 marker:text-blue-500">
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {section.paragraphs?.map((paragraph) => (
                    <p key={paragraph} className="mt-4 text-sm leading-6 text-gray-600">
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            <section className="mt-12 flex flex-col justify-between gap-6 rounded-3xl bg-gray-950 p-8 text-white sm:flex-row sm:items-center sm:p-10">
              <div>
                <h2 className="text-2xl font-semibold">{copy.contactTitle}</h2>
                <p className="mt-2 max-w-2xl leading-7 text-gray-300">{copy.contactDescription}</p>
              </div>
              <Link
                to="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                {copy.contact}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>

            <div className="mt-8 text-center">
              <Link to={relatedTo} className="text-sm font-medium text-blue-700 hover:text-blue-900">
                {copy.related}
              </Link>
            </div>
          </div>
        </section>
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
