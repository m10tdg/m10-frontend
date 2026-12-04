import { useRef } from "react";
import { useNavigate } from "react-router-dom";

import { LanguageSwitcher } from "@/shared/ui/LanguageSwitcher";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import { BrandMark } from "@/shared/ui/BrandMark";
import { MaskLines } from "@/shared/ui/Kinetic";
import { useLangStore } from "@/shared/stores/langStore";
import { cssVars, usePointerParallax } from "@/shared/lib/motion";
import { RunConsole } from "@/pages/home/components/hero/RunConsole";

interface AuthLayoutProps {
  children: React.ReactNode;
  footerLinks: string[];
}

const SHOWCASE = {
  en: {
    title: ["Every release,", "verified."],
    body: "Run cross-browser, visual and accessibility checks on every commit, and watch each step live.",
  },
  tr: {
    title: ["Her sürüm,", "doğrulanmış."],
    body: "Her commit'te tarayıcılar arası, görsel ve erişilebilirlik testlerini çalıştırın; her adımı canlı izleyin.",
  },
  de: {
    title: ["Jedes Release,", "geprüft."],
    body: "Führen Sie bei jedem Commit Cross-Browser-, visuelle und Barrierefreiheitstests aus und verfolgen Sie jeden Schritt live.",
  },
};

export function AuthLayout({ children, footerLinks }: AuthLayoutProps) {
  const navigate = useNavigate();
  const { lang } = useLangStore();
  const showcase = SHOWCASE[lang];
  const showcaseRef = useRef<HTMLElement>(null);

  usePointerParallax(showcaseRef);

  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Form column */}
      <div className="relative flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-5 py-4 sm:px-8">
          <button
            onClick={() => navigate("/")}
            className="rounded-lg transition-opacity hover:opacity-80 cursor-pointer"
            aria-label="M10 Platform home"
          >
            <BrandMark />
          </button>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[440px]" data-reveal>
            {children}

            {/* Footer links */}
            <div className="mt-7 flex items-center justify-center gap-5">
              {footerLinks.map((link, i) => (
                <a key={i} href="#" className="link-quiet text-[13px]">
                  {link}
                </a>
              ))}
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-ink-4">
              © 2026 M10 Platform · Technology Development Group
            </p>
          </div>
        </div>
      </div>

      {/* Showcase column (desktop) */}
      <aside
        ref={showcaseRef}
        aria-hidden
        className="relative hidden overflow-hidden border-l border-line bg-surface-1 lg:flex lg:flex-col lg:justify-center"
      >
        <div className="parallax grid-backdrop absolute -inset-16" style={cssVars({ "--depth": -12 })} />

        <div className="relative mx-auto w-full max-w-[560px] px-12 py-16">
          <div data-reveal="mask">
            <p className="kicker mb-6">
              <b>M10</b>
              {lang === "tr" ? "Test Otomasyonu" : lang === "de" ? "Testautomatisierung" : "Test Automation"}
            </p>
            <h2 className="display-lg text-ink-1">
              <MaskLines lines={showcase.title} />
            </h2>
            <p
              className="mt-5 max-w-md text-[16px] leading-[1.7] text-ink-3"
              data-reveal
              style={cssVars({ "--d": 3 })}
            >
              {showcase.body}
            </p>
          </div>

          <div className="mt-12 [perspective:1400px]" data-reveal style={cssVars({ "--d": 4 })}>
            <div className="tilt">
              <RunConsole />
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
