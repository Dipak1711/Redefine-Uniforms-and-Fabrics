import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Tone } from './Badge'

/* ---------- KPI tile ---------- */
const ICON_TONE: Record<Tone, string> = {
  ink: 'bg-ink-50 text-ink-600',
  gold: 'bg-gold-50 text-gold-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-rose-50 text-rose-600',
  maroon: 'bg-maroon-50 text-maroon-600',
  grey: 'bg-slate-100 text-slate-500',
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
        'min-w-0 rounded-xl2 border border-slate-200/80 bg-white p-3.5 shadow-card sm:p-4',
        'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift',
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        {icon ? (
          <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', ICON_TONE[tone])}>
            {icon}
          </span>
        ) : null}
        <p className="text-[10.5px] font-semibold uppercase leading-tight tracking-[0.06em] text-slate-500 sm:text-[11px] sm:tracking-[0.07em]">
          {label}
        </p>
      </div>
      <p className="tnum mt-2.5 break-words font-display text-[20px] leading-none font-semibold text-ink-900 sm:text-[25px]">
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
      className={cn('flex w-full gap-1 rounded-xl bg-slate-100 p-1 sm:w-auto', className)}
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
              'flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2.5 text-[12.5px] font-semibold transition-all duration-150 sm:flex-none sm:px-3.5 sm:text-[13px]',
              active
                ? 'bg-white text-ink-900 shadow-card'
                : 'text-slate-500 hover:text-ink-800',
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
export function BarList({
  rows,
  valueFormat,
}: {
  rows: { label: string; value: number; meta?: string }[]
  valueFormat: (n: number) => string
}) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <div className="flex flex-col gap-3">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <span className="truncate text-[12.5px] font-medium text-ink-800">{r.label}</span>
            <span className="tnum shrink-0 text-[12.5px] font-semibold text-ink-900">
              {valueFormat(r.value)}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-ink-500 transition-all duration-500"
              style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }}
            />
          </div>
          {r.meta ? <p className="mt-1 text-[11.5px] text-slate-500">{r.meta}</p> : null}
        </div>
      ))}
    </div>
  )
}
