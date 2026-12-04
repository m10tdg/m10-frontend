import clsx from 'clsx'

import { cssVars } from '@/shared/lib/motion'
import { MaskLines } from '@/shared/ui/Kinetic'

/** Editorial section heading: mono index kicker, masked display title, lead text. */
export function SectionHeader({
  index,
  badge,
  title,
  subtitle,
  align = 'split',
  className,
}: {
  index: string
  badge: string
  title: string
  subtitle?: string
  align?: 'split' | 'stack'
  className?: string
}) {
  return (
    <div
      data-reveal="mask"
      className={clsx(
        'mb-14 grid gap-6',
        align === 'split' && 'lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16',
        className,
      )}
    >
      <div>
        <p className="kicker mb-5">
          <b>{index}</b>
          {badge}
        </p>
        <h2 className="display-lg max-w-3xl text-ink-1">
          <MaskLines lines={[title]} />
        </h2>
      </div>
      {subtitle && (
        <p
          className="max-w-xl text-[16.5px] leading-[1.7] text-ink-3"
          data-reveal
          style={cssVars({ '--d': 2 })}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}
