import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type Tone = 'ink' | 'gold' | 'green' | 'amber' | 'red' | 'maroon' | 'grey'

const TONES: Record<Tone, string> = {
  ink: 'bg-ink-50 text-ink-700 ring-ink-100',
  gold: 'bg-gold-50 text-gold-700 ring-gold-100',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-700 ring-amber-100',
  red: 'bg-rose-50 text-rose-700 ring-rose-100',
  maroon: 'bg-maroon-50 text-maroon-600 ring-maroon-100',
  grey: 'bg-slate-100 text-slate-600 ring-slate-200',
}

export function Badge({
  tone = 'ink',
  children,
  className,
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export const BILL_TONE: Record<string, Tone> = {
  B2B: 'ink',
  SHOWROOM: 'green',
  CAMP: 'gold',
}
