import { Check, RotateCw, X } from 'lucide-react'

import { Marquee } from '@/shared/ui/Kinetic'

// Decorative telemetry strip: sample run events in a slow, pausable ticker.
const EVENTS = [
  { s: 'pass', spec: 'checkout.spec', env: 'chrome 131', meta: '1.84s' },
  { s: 'pass', spec: 'login.spec', env: 'safari 18.1', meta: '0.92s' },
  { s: 'retry', spec: 'search.spec', env: 'firefox 133', meta: 'retry 1/2' },
  { s: 'pass', spec: 'visual/home', env: '1440×900', meta: 'Δ 0.00%' },
  { s: 'pass', spec: 'a11y/forms', env: 'wcag 2.2 AA', meta: '0 issues' },
  { s: 'fail', spec: 'cart.spec', env: 'edge 131', meta: 'timeout 30s' },
  { s: 'pass', spec: 'profile.spec', env: 'pixel 8', meta: '2.10s' },
  { s: 'pass', spec: 'load/api', env: '500 vu', meta: 'p95 212ms' },
] as const

const ICON = { pass: Check, retry: RotateCw, fail: X }
const COLOR = { pass: 'text-pass', retry: 'text-warn', fail: 'text-fail' }

export function TickerWidget() {
  return (
    <div className="border-b border-line bg-surface-1/60 py-3.5" aria-label="Recent test runs">
      <Marquee seconds={60}>
        {EVENTS.map((e, i) => {
          const Icon = ICON[e.s]
          return (
            <span key={i} className="flex items-center gap-2.5 px-6 font-mono text-[12.5px] text-ink-3">
              <Icon className={`h-3.5 w-3.5 ${COLOR[e.s]}`} strokeWidth={2.5} />
              <span className="text-ink-1">{e.spec}</span>
              <span className="text-ink-4">·</span>
              <span>{e.env}</span>
              <span className="text-ink-4">·</span>
              <span className={`num ${COLOR[e.s]}`}>{e.meta}</span>
              <span className="ml-6 h-3 w-px bg-line-strong" />
            </span>
          )
        })}
      </Marquee>
    </div>
  )
}
