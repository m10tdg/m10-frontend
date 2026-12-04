import { useRef } from 'react'
import { ArrowRight, Play } from 'lucide-react'

import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { cssVars, usePointerParallax } from '@/shared/lib/motion'
import { MaskLines, RollText } from '@/shared/ui/Kinetic'
import { RunConsole } from './RunConsole'

export function HeroWidget() {
  const { lang } = useLangStore()
  const tx = translations[lang]
  const stageRef = useRef<HTMLElement>(null)

  usePointerParallax(stageRef)

  return (
    <section ref={stageRef} className="relative overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
      {/* Backdrop: blueprint grid on a slower parallax layer */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="parallax grid-backdrop absolute -inset-16" style={cssVars({ '--depth': -14 })} />
        <div className="absolute inset-x-0 bottom-0 h-px bg-line" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          {/* Copy */}
          <div data-reveal="mask">
            <div className="mb-7 flex flex-wrap items-center gap-3">
              <span className="chip" style={cssVars({ '--chip': 'var(--signal-pass)' })}>
                <span className="live-dot !h-1.5 !w-1.5" />
                live
              </span>
              <span className="text-[14px] text-ink-3">{tx.hero.badge}</span>
            </div>

            <h1 className="display-xl text-ink-1">
              <MaskLines
                lines={[
                  tx.hero.title1,
                  <span key="title2" className="ink-underline">{tx.hero.title2}</span>,
                ]}
              />
            </h1>

            <p
              className="mt-7 max-w-xl text-[17px] leading-[1.7] text-ink-3 sm:text-lg"
              data-reveal
              style={cssVars({ '--d': 3 })}
            >
              {tx.hero.subtitle}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row" data-reveal style={cssVars({ '--d': 5 })}>
              <a href="#cta" className="btn btn-primary h-12 px-6 text-base">
                {tx.hero.cta1}
                <ArrowRight className="btn-arrow h-4 w-4" />
              </a>
              <a href="#innovation" className="btn btn-ghost h-12 px-6 text-base">
                <Play className="h-3.5 w-3.5 fill-current" />
                {tx.hero.cta2}
              </a>
            </div>
          </div>

          {/* Showcase: pointer + scroll camera */}
          <div className="relative pt-10 [perspective:1400px] sm:pb-16 lg:pb-10" data-reveal style={cssVars({ '--d': 4 })}>
            <div className="tilt relative mx-auto max-w-[540px]">
              <RunConsole />

              {/* Floating telemetry cards on deeper parallax layers */}
              <div
                className="parallax panel absolute -bottom-24 left-6 hidden w-52 px-4 py-3 sm:block lg:-left-10"
                style={cssVars({ '--depth': 18 })}
                aria-hidden
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-4">visual diff</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-pass" />
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="num text-2xl text-ink-1">0.02</span>
                  <span className="num text-sm text-ink-3">%</span>
                </div>
                <div className="mt-2 flex h-5 items-end gap-[3px]">
                  {[38, 52, 30, 64, 44, 22, 58, 36, 48, 18, 42, 26].map((h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-sm bg-[color-mix(in_oklab,var(--signal-pass)_55%,transparent)]"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>

              <div
                className="parallax panel absolute -top-14 right-10 hidden items-center gap-2.5 px-3.5 py-2.5 md:flex"
                style={cssVars({ '--depth': 24 })}
                aria-hidden
              >
                <span className="font-mono text-[11px] text-ink-4">p95</span>
                <span className="num text-sm text-ink-1">1.84s</span>
                <span className="font-mono text-[11px] text-pass">−12%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <dl
          className="mt-20 grid grid-cols-2 border-y border-line md:grid-cols-4 lg:mt-24"
          data-reveal
          style={cssVars({ '--d': 2 })}
        >
          {tx.stats.map((stat: { label: string; value: string }, idx: number) => (
            <div
              key={idx}
              className={
                'flex flex-col gap-2 px-1 py-6 sm:px-6 ' +
                (idx % 2 === 1 ? 'border-l border-line ' : '') +
                (idx === 2 ? 'border-t border-line md:border-l md:border-t-0 ' : '') +
                (idx === 3 ? 'border-t border-line md:border-t-0' : '')
              }
            >
              <dt className="order-2 text-[14px] text-ink-3">{stat.label}</dt>
              <dd className="order-1 num text-[clamp(1.75rem,3.2vw,2.5rem)] font-medium leading-none text-ink-1">
                <RollText text={stat.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
