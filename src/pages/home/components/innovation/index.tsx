import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { cssVars } from '@/shared/lib/motion'
import { SectionHeader } from '../section-header'
import { innovationConfig } from './config'

export function InnovationWidget() {
  const { lang } = useLangStore()
  const tx = translations[lang]

  return (
    <section
      id="innovation"
      className="scroll-mt-20 border-y border-line bg-surface-1 px-4 py-24 sm:px-6 lg:px-8 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        {/* Sticky heading column */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader
            index="02"
            badge={tx.innovation.badge}
            title={tx.innovation.title}
            subtitle={tx.innovation.subtitle}
            align="stack"
            className="!mb-0"
          />
        </div>

        <div className="grid gap-4 pt-6 sm:grid-cols-2 sm:pb-10 lg:pt-0">
          {tx.innovation.items.map((item: { title: string; desc: string }, idx: number) => {
            const cfg = innovationConfig[idx]
            const Icon = cfg.icon
            return (
              <article
                key={idx}
                data-reveal
                style={cssVars({ '--d': idx, '--tone': cfg.color })}
                className={
                  'panel panel-hover spot group flex flex-col bg-[var(--bg)] p-7 ' +
                  (idx % 2 === 1 ? 'sm:translate-y-10' : '')
                }
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-mono text-[11.5px] text-ink-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--tone)]" />
                    {cfg.tag}
                  </span>
                  <span className="num text-xs text-ink-4">0{idx + 1}</span>
                </div>

                <span className="mt-10 flex h-12 w-12 items-center justify-center rounded-xl bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] text-[var(--tone)] transition-transform duration-500 ease-out-expo group-hover:-rotate-6 group-hover:scale-105">
                  <Icon className="h-[22px] w-[22px]" strokeWidth={1.75} />
                </span>

                <h3 className="mt-6 font-display text-[21px] font-semibold leading-tight tracking-[-0.015em] text-ink-1">
                  {item.title}
                </h3>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-ink-3">{item.desc}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
