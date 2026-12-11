import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'gold' | 'ghost' | 'subtle' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'btn-sheen bg-gradient-to-r from-ink-500 via-ink-600 to-ink-700 text-white shadow-[0_4px_14px_rgba(79,50,224,0.28)] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(79,50,224,0.36)] active:translate-y-0',
  gold: 'btn-sheen bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-[0_4px_14px_rgba(249,115,22,0.32)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(249,115,22,0.42)] active:translate-y-0',
  ghost:
    'bg-white text-ink-800 border border-slate-200/90 hover:-translate-y-0.5 hover:bg-ink-50/70 hover:border-ink-200 hover:text-ink-900 hover:shadow-card active:translate-y-0 shadow-2xs',
  subtle: 'bg-ink-50/70 text-ink-700 hover:bg-ink-100/80 hover:text-ink-900',
  danger: 'bg-white text-maroon-600 border border-maroon-200 hover:bg-maroon-50 hover:border-maroon-300',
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
