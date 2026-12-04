import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { langLabels } from '@/shared/config/i18n'
import type { Lang } from '@/shared/stores/types'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { BrandMark } from '@/shared/ui/BrandMark'

// Routes for footer links, by section and position in `tx.footer.links[section]`.
// `null` entries have no page yet and render as plain placeholders.
const FOOTER_ROUTES: Partial<Record<'product' | 'company' | 'support', (string | null)[]>> = {
  product: ['/features', '/pricing', '/docs', null],
  company: ['/about', '/blog', null, '/contact'],
  support: ['/help', null, '/security', '/privacy'],
}

export function FooterWidget() {
  const { lang, setLang } = useLangStore()
  const tx = translations[lang]

  return (
    <footer className="relative overflow-hidden border-t border-line bg-surface-1 px-4 pt-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <BrandMark />
            <p className="mt-5 max-w-xs text-[14.5px] leading-[1.65] text-ink-3">{tx.footer.tagline}</p>

            <div className="mt-6 inline-flex rounded-[10px] border border-line-strong p-1">
              {(Object.keys(langLabels) as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={clsx(
                    'rounded-md px-3 py-1.5 text-xs transition-colors cursor-pointer',
                    lang === l ? 'bg-ink-1 text-[var(--bg)]' : 'text-ink-3 hover:text-ink-1',
                  )}
                >
                  {langLabels[l]}
                </button>
              ))}
            </div>
          </div>

          {/* Links */}
          {(["product", "company", "support"] as const).map((section) => (
            <div key={section}>
              <h4 className="mb-5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-4">
                {tx.footer[section]}
              </h4>
              <ul className="space-y-3">
                {tx.footer.links[section].map((link: string, i: number) => (
                  <li key={i}>
                    {FOOTER_ROUTES[section]?.[i] ? (
                      <Link to={FOOTER_ROUTES[section][i]!} className="link-quiet text-[14.5px]">
                        {link}
                      </Link>
                    ) : (
                      <a href="#" className="link-quiet text-[14.5px]">
                        {link}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-line py-7 sm:flex-row">
          <p className="text-[13.5px] text-ink-4">{tx.footer.rights}</p>
          <div className="flex items-center gap-2.5 font-mono text-xs text-ink-3">
            <span className="live-dot !h-1.5 !w-1.5 text-pass" />
            {lang === "tr" ? "Tüm sistemler çalışıyor" : lang === "de" ? "Alle Systeme laufen" : "All systems operational"}
          </div>
        </div>
      </div>

      {/* Oversized outlined wordmark */}
      <div
        aria-hidden
        className="pointer-events-none -mb-[0.22em] select-none text-center font-display text-[clamp(6rem,24vw,22rem)] font-bold leading-[0.8] tracking-[-0.06em] text-transparent"
        style={{ WebkitTextStroke: '1px var(--line-strong)' }}
      >
        M10
      </div>
    </footer>
  )
}
