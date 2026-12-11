import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'gold' | 'ghost' | 'subtle' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-b from-ink-600 to-ink-800 text-white hover:from-ink-500 hover:to-ink-700 active:from-ink-800 active:to-ink-900 shadow-card',
  gold: 'bg-gradient-to-b from-gold-300 to-gold-400 text-ink-950 hover:from-gold-200 hover:to-gold-300 active:from-gold-400 active:to-gold-500 shadow-card border border-gold-500/20',
  ghost:
    'bg-white text-ink-800 border border-slate-200/90 hover:bg-ink-50/50 hover:border-ink-200 hover:text-ink-900 shadow-2xs',
  subtle: 'bg-slate-100 text-ink-700 hover:bg-ink-50 hover:text-ink-900',
  danger: 'bg-white text-maroon-600 border border-maroon-200 hover:bg-maroon-50',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8.5 px-3 text-[12.5px] gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-[13.5px] gap-2 rounded-xl',
  lg: 'h-12 px-5 text-[14.5px] gap-2.5 rounded-xl',
}

export function buttonClass(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra?: string,
) {
  return cn(
    'inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-semibold',
    'transition-all duration-150 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    extra,
  )
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  block?: boolean
  children?: ReactNode
}

export function Button({ variant = 'primary', size = 'md', block, className, ...rest }: Props) {
  return <button className={buttonClass(variant, size, cn(block && 'w-full', className))} {...rest} />
}
