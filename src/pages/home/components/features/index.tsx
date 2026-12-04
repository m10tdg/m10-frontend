import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { cssVars } from '@/shared/lib/motion'
import { SectionHeader } from '../section-header'
import { featureConfig } from './config'

export function FeaturesWidget() {
  const { lang } = useLangStore()
  const tx = translations[lang]

  return (
    <section id="features" className="scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="01"
          badge={tx.features.badge}
          title={tx.features.title}
          subtitle={tx.features.subtitle}
        />

        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
          {tx.features.items.map((item: { title: string; desc: string }, idx: number) => {
            const cfg = featureConfig[idx]
            const Icon = cfg.icon
            return (
              <article
                key={idx}
                data-reveal
                style={cssVars({ '--d': idx, '--tone': cfg.color })}
                className="spot group relative flex min-h-[290px] flex-col bg-surface-1 p-7 transition-colors duration-300 hover:bg-surface-2"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-surface-1 text-ink-1 transition-colors duration-300 group-hover:text-[var(--tone)]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="num text-xs text-ink-4">0{idx + 1}</span>
                </div>

                <h3 className="mt-auto pt-10 text-[17px] leading-snug text-ink-1">{item.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.65] text-ink-3">{item.desc}</p>

                {/* Accent rule that draws in on hover */}
                <span className="absolute inset-x-7 top-0 h-px origin-left scale-x-0 bg-[var(--tone)] transition-transform duration-500 ease-out-expo group-hover:scale-x-100" />
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
