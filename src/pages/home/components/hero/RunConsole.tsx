import { useEffect, useState } from 'react'
import { Check, CornerDownRight, RotateCw } from 'lucide-react'
import clsx from 'clsx'

import { cssVars, prefersReducedMotion } from '@/shared/lib/motion'

// Decorative demo run shown on the landing page. Pure UI: no data is fetched.
const STEPS = [
  { verb: 'goto', target: '/checkout', ms: 412 },
  { verb: 'fill', target: 'input[name=email]', ms: 96 },
  { verb: 'click', target: '[data-test=pay-now]', ms: 238, retry: true },
  { verb: 'expect', target: '.receipt → toBeVisible', ms: 1180 },
  { verb: 'snapshot', target: 'checkout@1440w', ms: 642 },
] as const

const BROWSERS = [
  { name: 'Chrome', ver: '131', done: 1 },
  { name: 'Firefox', ver: '133', done: 0.92 },
  { name: 'Safari', ver: '18.1', done: 0.84 },
  { name: 'Edge', ver: '131', done: 0.96 },
]

const TICK_MS = 950
// Ticks: one per step, an extra one for the retry, then a pause on the finished state.
const RETRY_AT = STEPS.findIndex((s) => 'retry' in s && s.retry)
const TOTAL_TICKS = STEPS.length + 1 + 4

type StepState = 'queued' | 'running' | 'retry' | 'passed'

function stepStates(tick: number): StepState[] {
  return STEPS.map((_, i) => {
    // Steps after the retry shift by one tick.
    const start = i <= RETRY_AT ? i : i + 1
    if (i === RETRY_AT) {
      if (tick < start) return 'queued'
      if (tick === start) return 'running'
      if (tick === start + 1) return 'retry'
      return 'passed'
    }
    if (tick < start) return 'queued'
    if (tick === start) return 'running'
    return 'passed'
  })
}

const STATE_COLOR: Record<StepState, string> = {
  queued: 'var(--ink-4)',
  running: 'var(--signal-run)',
  retry: 'var(--signal-warn)',
  passed: 'var(--signal-pass)',
}

export function RunConsole() {
  const [tick, setTick] = useState(() => (prefersReducedMotion() ? TOTAL_TICKS - 1 : 0))

  useEffect(() => {
    if (prefersReducedMotion()) return
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      setTick((t) => (t + 1) % TOTAL_TICKS)
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  const states = stepStates(tick)
  const finished = states.every((s) => s === 'passed')
  const elapsed = STEPS.reduce(
    (sum, step, i) => sum + (states[i] === 'passed' ? step.ms : states[i] === 'queued' ? 0 : step.ms / 2),
    0,
  )
  const passedCount = states.filter((s) => s === 'passed').length

  return (
    <div className="panel overflow-hidden text-left shadow-[var(--shadow-lift)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="num text-[11px] text-ink-4">RUN</span>
          <span className="num text-[13px] text-ink-1">#4182</span>
          <span className="h-3.5 w-px bg-line-strong" />
          <span className="truncate font-mono text-[12.5px] text-ink-3">checkout.spec.ts</span>
        </div>
        <span
          className="chip shrink-0"
          style={cssVars({ '--chip': finished ? 'var(--signal-pass)' : 'var(--signal-run)' })}
        >
          {finished ? <Check className="h-3 w-3" /> : <span className="live-dot !h-1.5 !w-1.5" />}
          {finished ? 'passed' : 'running'}
        </span>
      </div>

      {/* Steps */}
      <ol className="px-2 py-2">
        {STEPS.map((step, i) => {
          const state = states[i]
          return (
            <li
              key={step.verb + i}
              className={clsx(
                'relative grid grid-cols-[1.25rem_4.5rem_1fr_auto] items-center gap-2 overflow-hidden rounded-lg px-2.5 py-[7px] font-mono text-[12.5px] transition-colors duration-300',
                state === 'running' && 'bg-[color-mix(in_oklab,var(--signal-run)_9%,transparent)]',
                state === 'retry' && 'bg-[color-mix(in_oklab,var(--signal-warn)_10%,transparent)]',
              )}
            >
              {state === 'running' && <span className="run-bar absolute inset-x-0 bottom-0 h-px" />}
              <span className="flex items-center justify-center" style={{ color: STATE_COLOR[state] }}>
                {state === 'passed' ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                ) : state === 'retry' ? (
                  <RotateCw className="h-3.5 w-3.5 animate-spin [animation-duration:1.4s]" />
                ) : state === 'running' ? (
                  <span className="live-dot !h-1.5 !w-1.5" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full border border-current" />
                )}
              </span>
              <span className={state === 'queued' ? 'text-ink-4' : 'text-accent-ink'}>{step.verb}</span>
              <span className={clsx('truncate', state === 'queued' ? 'text-ink-4' : 'text-ink-2')}>
                {step.target}
              </span>
              <span className="num text-right text-[11.5px]" style={{ color: STATE_COLOR[state] }}>
                {state === 'passed'
                  ? `${step.ms}ms`
                  : state === 'retry'
                    ? 'retry 1/2'
                    : state === 'running'
                      ? '···'
                      : '—'}
              </span>
            </li>
          )
        })}
      </ol>

      {/* Log line */}
      <div className="flex items-center gap-2 border-t border-line px-4 py-2.5 font-mono text-[11.5px] text-ink-3">
        <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-ink-4" />
        <span className="truncate">
          {finished
            ? `${STEPS.length}/${STEPS.length} steps passed · 4 browsers · 0 flaky`
            : `${passedCount}/${STEPS.length} steps · waiting on network idle`}
        </span>
        <span className="caret ml-auto text-ink-4" />
      </div>

      {/* Browser matrix */}
      <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
        {BROWSERS.map((b, i) => {
          const progress = finished ? 1 : Math.min(b.done, (passedCount + 0.6) / STEPS.length) * (0.9 + i * 0.02)
          return (
            <div key={b.name} className="bg-surface-1 px-3.5 py-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[12.5px] font-medium text-ink-2">{b.name}</span>
                <span className="num text-[10.5px] text-ink-4">{b.ver}</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-3">
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out-expo"
                  style={{
                    width: `${Math.min(progress, 1) * 100}%`,
                    backgroundColor: finished ? 'var(--signal-pass)' : 'var(--signal-run)',
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer meter */}
      <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-4">elapsed</span>
        <span className="num text-[13px] text-ink-1">{(elapsed / 1000).toFixed(2)}s</span>
      </div>
    </div>
  )
}
