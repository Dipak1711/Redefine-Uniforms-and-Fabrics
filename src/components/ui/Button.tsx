import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'gold' | 'ghost' | 'subtle' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-ink-800 text-white hover:bg-ink-700 active:bg-ink-900 shadow-card',
  gold: 'bg-gold-400 text-ink-900 hover:bg-gold-300 active:bg-gold-500 shadow-card',
  ghost: 'bg-white text-ink-800 border border-slate-200 hover:bg-slate-50 hover:border-slate-300',
  subtle: 'bg-slate-100 text-ink-700 hover:bg-slate-200',
  danger: 'bg-white text-maroon-600 border border-maroon-200 hover:bg-maroon-50',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-[12.5px] gap-1.5 rounded-lg',
  md: 'h-11 px-4 text-[13.5px] gap-2 rounded-xl',
  lg: 'h-[52px] px-6 text-[15px] gap-2.5 rounded-xl',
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
