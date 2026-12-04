import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { cssVars } from '@/shared/lib/motion'
import { MaskLines } from '@/shared/ui/Kinetic'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function CtaBannerWidget() {
  const { lang } = useLangStore()
  const tx = translations[lang]
  const navigate = useNavigate()

  return (
    <section id="cta" className="scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        {/* Inverse block: dark in light mode, light in dark mode */}
        <div
          data-reveal="mask"
          className="spot relative overflow-hidden rounded-[1.75rem] px-6 py-16 sm:px-14 sm:py-24"
          style={cssVars({
            backgroundColor: 'var(--surface-inverse)',
            color: 'var(--bg)',
            '--spot-color': 'color-mix(in oklab, var(--accent) 22%, transparent)',
          })}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(color-mix(in oklab, var(--bg) 9%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--bg) 9%, transparent) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              maskImage: 'linear-gradient(115deg, transparent 35%, #000 100%)',
              WebkitMaskImage: 'linear-gradient(115deg, transparent 35%, #000 100%)',
            }}
          />

          <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <p className="mb-6 font-mono text-xs uppercase tracking-[0.12em] opacity-60">06 — M10 Platform</p>
              <h2 className="display-lg max-w-2xl">
                <MaskLines lines={[tx.cta.title]} />
              </h2>
            </div>

            <div data-reveal style={cssVars({ '--d': 3 })}>
              <p className="mb-8 max-w-md text-[16.5px] leading-[1.7] opacity-75">{tx.cta.subtitle}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button className="btn btn-primary h-12 px-6 text-base">
                  {tx.cta.cta1}
                  <ArrowRight className="btn-arrow h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate("/contact")}
                  className="btn h-12 border px-6 text-base transition-colors hover:bg-[color-mix(in_oklab,var(--bg)_8%,transparent)]"
                  style={{ borderColor: 'color-mix(in oklab, var(--bg) 28%, transparent)' }}
                >
                  {tx.cta.cta2}
                  <ChevronRight className="btn-arrow h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
