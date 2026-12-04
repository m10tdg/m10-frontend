import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { cssVars } from '@/shared/lib/motion'
import { StarRating } from '@/shared/ui/StarRating'
import { SectionHeader } from '../section-header'

export function TestimonialsWidget() {
  const { lang } = useLangStore()
  const tx = translations[lang]

  return (
    <section className="border-t border-line bg-surface-1 px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="05"
          badge={tx.testimonials.badge}
          title={tx.testimonials.title}
          subtitle={tx.testimonials.subtitle}
        />

        <div className="grid gap-5 md:grid-cols-3">
          {tx.testimonials.items.map(
            (
              item: {
                name: string;
                role: string;
                avatar: string;
                text: string;
                rating: number;
              },
              idx: number
            ) => (
              <figure
                key={idx}
                data-reveal
                style={cssVars({ '--d': idx })}
                className={
                  'panel panel-hover spot flex flex-col bg-[var(--bg)] p-7 ' +
                  (idx === 1 ? 'md:translate-y-8' : '')
                }
              >
                <div className="flex items-center justify-between">
                  <StarRating count={item.rating} />
                  <span aria-hidden className="font-display text-5xl leading-none text-line-strong">
                    &ldquo;
                  </span>
                </div>

                <blockquote className="mt-5 mb-7 flex-1 text-[15.5px] leading-[1.7] text-ink-2">
                  {item.text}
                </blockquote>

                <figcaption className="flex items-center gap-3 border-t border-line pt-5">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="h-11 w-11 rounded-full object-cover ring-1 ring-line-strong"
                  />
                  <div>
                    <div className="text-[14.5px] font-medium text-ink-1">{item.name}</div>
                    <div className="text-[13px] text-ink-3">{item.role}</div>
                  </div>
                </figcaption>
              </figure>
            )
          )}
        </div>
      </div>
    </section>
  )
}
