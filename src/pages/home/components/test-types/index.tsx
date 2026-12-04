import { ArrowUpRight } from 'lucide-react'

import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { cssVars } from '@/shared/lib/motion'
import { SectionHeader } from '../section-header'
import { testTypeConfig } from './config'

export function TestTypesWidget() {
  const { lang } = useLangStore()
  const tx = translations[lang]

  return (
    <section id="tests" className="scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="03"
          badge={tx.testTypes.badge}
          title={tx.testTypes.title}
          subtitle={tx.testTypes.subtitle}
        />

        <div className="grid gap-px border-y border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {tx.testTypes.items.map((item: { title: string; desc: string }, idx: number) => {
            const cfg = testTypeConfig[idx]
            const Icon = cfg.icon
            return (
              <article
                key={idx}
                data-reveal
                style={cssVars({ '--d': idx % 3, '--tone': cfg.color })}
                className="spot group relative cursor-default bg-[var(--bg)] px-1 py-8 transition-colors duration-300 hover:bg-surface-1 sm:px-6"
              >
                <div className="flex items-start gap-5">
                  <span className="num pt-1 text-xs text-ink-4">{String(idx + 1).padStart(2, '0')}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <Icon className="h-[18px] w-[18px] text-[var(--tone)]" strokeWidth={1.9} />
                      <h3 className="text-[17px] text-ink-1">{item.title}</h3>
                      <ArrowUpRight className="ml-auto h-4 w-4 -translate-x-1 translate-y-1 text-ink-4 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
                    </div>
                    <p className="mt-3 text-[14.5px] leading-[1.65] text-ink-3">{item.desc}</p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
