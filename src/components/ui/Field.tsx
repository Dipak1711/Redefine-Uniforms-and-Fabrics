import { forwardRef, useId } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/utils'

const CONTROL =
  'w-full rounded-xl border border-slate-200 bg-white px-3 text-[13.5px] text-ink-900 ' +
  'placeholder:text-slate-400 transition-colors duration-150 ' +
  'hover:border-slate-300 focus:border-ink-500 focus:outline-2 focus:outline-offset-1 focus:outline-ink-500/60 ' +
  'disabled:bg-slate-50 disabled:text-slate-400'

function Shell({
  id,
  label,
  hint,
  suffix,
  children,
  className,
}: {
  id: string
  label?: ReactNode
  hint?: ReactNode
  suffix?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? (
        <label
          htmlFor={id}
          className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-slate-500"
        >
          <span>{label}</span>
          {suffix}
        </label>
      ) : null}
      {children}
      {hint ? <p className="text-[11.5px] leading-snug text-slate-500">{hint}</p> : null}
    </div>
  )
}

type TextProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: ReactNode
  hint?: ReactNode
  suffix?: ReactNode
  wrapClass?: string
}

export const TextField = forwardRef<HTMLInputElement, TextProps>(function TextField(
  { label, hint, suffix, wrapClass, className, id, ...rest },
  ref,
) {
  const auto = useId()
  const fieldId = id ?? auto
  return (
    <Shell id={fieldId} label={label} hint={hint} suffix={suffix} className={wrapClass}>
      <input ref={ref} id={fieldId} className={cn(CONTROL, 'h-11', className)} {...rest} />
    </Shell>
  )
})

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: ReactNode
  hint?: ReactNode
  wrapClass?: string
}

export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField(
  { label, hint, wrapClass, className, id, children, ...rest },
  ref,
) {
  const auto = useId()
  const fieldId = id ?? auto
  return (
    <Shell id={fieldId} label={label} hint={hint} className={wrapClass}>
      <div className="relative">
        <select
          ref={ref}
          id={fieldId}
          className={cn(CONTROL, 'h-11 cursor-pointer appearance-none pr-9', className)}
          {...rest}
        >
          {children}
        </select>
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 fill-slate-400"
        >
          <path d="M7 10l5 5 5-5z" />
        </svg>
      </div>
    </Shell>
  )
})

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: ReactNode
  hint?: ReactNode
  wrapClass?: string
}

export const TextArea = forwardRef<HTMLTextAreaElement, AreaProps>(function TextArea(
  { label, hint, wrapClass, className, id, ...rest },
  ref,
) {
  const auto = useId()
  const fieldId = id ?? auto
  return (
    <Shell id={fieldId} label={label} hint={hint} className={wrapClass}>
      <textarea ref={ref} id={fieldId} rows={3} className={cn(CONTROL, 'py-2.5', className)} {...rest} />
    </Shell>
  )
})
