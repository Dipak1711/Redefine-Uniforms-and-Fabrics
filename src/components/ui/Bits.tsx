import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Tone } from './Badge'

/* ---------- KPI tile ---------- */
const ICON_TONE: Record<Tone, string> = {
  ink: 'bg-gradient-to-br from-ink-50 to-ink-100 text-ink-600 ring-1 ring-ink-200/60',
  gold: 'bg-gradient-to-br from-gold-50 to-gold-100 text-gold-600 ring-1 ring-gold-200/70',
  green: 'bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 ring-1 ring-emerald-200/70',
  teal: 'bg-gradient-to-br from-teal-50 to-teal-100 text-teal-600 ring-1 ring-teal-100',
  amber: 'bg-gradient-to-br from-amber-50 to-amber-100 text-amber-600 ring-1 ring-amber-200/70',
  red: 'bg-gradient-to-br from-rose-50 to-rose-100 text-rose-600 ring-1 ring-rose-200/70',
  maroon: 'bg-gradient-to-br from-maroon-50 to-maroon-100 text-maroon-600 ring-1 ring-maroon-200/70',
  grey: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200',
}

const ACCENT_BAR: Record<Tone, string> = {
  ink: 'before:bg-gradient-to-r before:from-ink-500 before:to-teal-500',
  gold: 'before:bg-gradient-to-r before:from-amber-400 before:via-orange-500 before:to-rose-500',
  green: 'before:bg-gradient-to-r before:from-emerald-500 before:to-teal-400',
  teal: 'before:bg-gradient-to-r before:from-teal-500 before:to-ink-400',
  amber: 'before:bg-gradient-to-r before:from-amber-500 before:to-orange-500',
  red: 'before:bg-gradient-to-r before:from-rose-500 before:to-maroon-500',
  maroon: 'before:bg-gradient-to-r before:from-maroon-600 before:to-rose-500',
  grey: 'before:bg-slate-300',
}

export function Stat({
  label,
  value,
  sub,
  icon,
  tone = 'ink',
  className,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  icon?: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <div
      className={cn(
        'anim-rise relative min-w-0 overflow-hidden rounded-xl2 border border-ink-100/90 bg-white p-3.5 shadow-card sm:p-4',
        'before:absolute before:inset-x-0 before:top-0 before:h-[3.5px]',
        ACCENT_BAR[tone],
        'transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-lift',
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        {icon ? (
          <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', ICON_TONE[tone])}>
            {icon}
          </span>
        ) : null}
          <p className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.06em] text-slate-500 sm:text-[11px] sm:tracking-[0.07em]">
            {label}
          </p>
      </div>
        <p className="tnum mt-2.5 break-words font-display text-[20px] leading-none font-semibold text-ink-900 sm:text-[24px]">
          {value}
        </p>
        {sub ? <p className="mt-1.5 text-[12px] text-slate-500">{sub}</p> : null}
    </div>
  )
}

/* ---------- Segmented tabs ---------- */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; icon?: ReactNode }[]
  className?: string
}) {
  return (
    <div
      role="tablist"
      className={cn('flex w-full gap-1 rounded-xl bg-ink-50/90 p-1 ring-1 ring-ink-100 sm:w-auto', className)}
    >
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex h-9.5 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2.5 text-[12.5px] font-semibold transition-all duration-150 sm:flex-none sm:px-3.5 sm:text-[13px]',
              active
                ? 'bg-gradient-to-r from-ink-500 to-ink-600 text-white shadow-sm'
                : 'text-ink-700/75 hover:bg-white/70 hover:text-ink-900',
            )}
          >
            {o.icon}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Progress / stock meter ---------- */
export function Meter({ value, max, className }: { value: number; max: number; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  const tone = pct <= 20 ? 'bg-rose-500' : pct <= 50 ? 'bg-gold-400' : 'bg-emerald-500'
  return (
    <div className={cn('h-1.5 w-full min-w-16 overflow-hidden rounded-full bg-slate-200', className)}>
      <div className={cn('h-full rounded-full transition-all duration-500', tone)} style={{ width: `${pct}%` }} />
    </div>
  )
}

/* ---------- Empty state ---------- */
export function Empty({
  title,
  sub,
  icon,
  action,
}: {
  title: string
  sub?: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-14 text-center">
      {icon ? (
        <span className="grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
          {icon}
        </span>
      ) : null}
      <p className="text-[14.5px] font-semibold text-ink-900">{title}</p>
      {sub ? <p className="max-w-sm text-[12.5px] leading-relaxed text-slate-500">{sub}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}

/* ---------- Notice strip ---------- */
export function Notice({
  tone = 'gold',
  icon,
  children,
  className,
}: {
  tone?: 'gold' | 'ink' | 'green' | 'red'
  icon?: ReactNode
  children: ReactNode
  className?: string
}) {
  const tones = {
    gold: 'bg-gold-50 border-gold-200 text-gold-800',
    ink: 'bg-ink-50 border-ink-100 text-ink-700',
    green: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    red: 'bg-rose-50 border-rose-200 text-rose-800',
  }
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12.5px] leading-relaxed',
        tones[tone],
        className,
      )}
    >
      {icon ? <span className="mt-px shrink-0">{icon}</span> : null}
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/* ---------- Simple horizontal bar chart (no chart library) ---------- */
const BAR_GRADIENTS = [
  'from-ink-500 to-ink-400',
  'from-teal-500 to-emerald-400',
  'from-gold-400 to-amber-400',
  'from-maroon-500 to-rose-400',
]

export function BarList({
  rows,
  valueFormat,
}: {
  rows: { label: string; value: number; meta?: string; tone?: 'ink' | 'green' | 'gold' | 'maroon' }[]
  valueFormat: (n: number) => string
}) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  const toneGradient = {
    ink: 'from-ink-500 to-ink-400',
    green: 'from-teal-500 to-emerald-400',
    gold: 'from-gold-400 to-amber-400',
    maroon: 'from-maroon-500 to-rose-400',
  }
  return (
            <div className="flex flex-col gap-3.5">
              {rows.map((r, idx) => {
                const grad = r.tone ? toneGradient[r.tone] : BAR_GRADIENTS[idx % BAR_GRADIENTS.length]
                const pct = r.value > 0 ? Math.max(4, (r.value / max) * 100) : 0
                return (
          <div key={r.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="truncate text-[13px] font-semibold text-ink-800">{r.label}</span>
              <span className="tnum shrink-0 text-[13px] font-bold text-ink-900">
                {valueFormat(r.value)}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/60">
              <div
                className={cn(
                  'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                  grad,
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
            {r.meta ? <p className="mt-1 text-[11.5px] text-slate-500">{r.meta}</p> : null}
          </div>
            )
      })}
          </div>
          )
}
