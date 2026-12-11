import { forwardRef, useId } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/utils'

const CONTROL =
  'w-full rounded-xl border border-slate-200/90 bg-white px-3 text-[13.5px] text-ink-900 ' +
  'placeholder:text-slate-400 transition-all duration-150 ' +
  'hover:border-ink-300/80 focus:border-ink-500 focus:outline-none focus:ring-3 focus:ring-ink-500/15 ' +
  'disabled:bg-slate-50 disabled:text-slate-400'

function Shell({
  id,
  label,
  required,
  hint,
  suffix,
  children,
  className,
}: {
  id: string
  label?: ReactNode
  required?: boolean
  hint?: ReactNode
  suffix?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
      <div className={cn('flex flex-col gap-1', className)}>
        {label ? (
          <label
            htmlFor={id}
            className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-slate-600"
          >
            <span>
              {label}
              {required ? <span className="ml-0.5 text-maroon-500">*</span> : null}
            </span>
            {suffix}
          </label>
        ) : null}
        {children}
        {hint ? <p className="text-[11px] leading-snug text-slate-500">{hint}</p> : null}
      </div>
      )
}

      type TextProps = InputHTMLAttributes<HTMLInputElement> & {
        label ?: ReactNode
  hint?: ReactNode
        suffix?: ReactNode
        prefixIcon?: ReactNode
        wrapClass?: string
}

        export const TextField = forwardRef<HTMLInputElement, TextProps>(function TextField(
        {label, hint, suffix, prefixIcon, wrapClass, className, id, required, ...rest },
        ref,
        ) {
  const auto = useId()
        const fieldId = id ?? auto
        return (
          <Shell id={fieldId} label={label} required={required} hint={hint} suffix={suffix} className={wrapClass}>
            <div className="relative">
              {prefixIcon ? (
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {prefixIcon}
                </span>
              ) : null}
              <input
                ref={ref}
                id={fieldId}
                required={required}
                className={cn(CONTROL, 'h-10', prefixIcon && 'pl-9', className)}
                {...rest}
              />
            </div>
          </Shell>
          )
})

          type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
            label ?: ReactNode
  hint?: ReactNode
            wrapClass?: string
}

            export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField(
            {label, hint, wrapClass, className, id, required, children, ...rest },
            ref,
            ) {
  const auto = useId()
            const fieldId = id ?? auto
            return (
              <Shell id={fieldId} label={label} required={required} hint={hint} className={wrapClass}>
                <div className="relative">
                  <select
                    ref={ref}
                    id={fieldId}
                    required={required}
                    className={cn(CONTROL, 'h-10 cursor-pointer appearance-none pr-9', className)}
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
                label ?: ReactNode
  hint?: ReactNode
                wrapClass?: string
}

                export const TextArea = forwardRef<HTMLTextAreaElement, AreaProps>(function TextArea(
                {label, hint, wrapClass, className, id, required, ...rest },
                ref,
                ) {
  const auto = useId()
                const fieldId = id ?? auto
                return (
                  <Shell id={fieldId} label={label} required={required} hint={hint} className={wrapClass}>
                    <textarea
                      ref={ref}
                      id={fieldId}
                      required={required}
                      rows={2}
                      className={cn(CONTROL, 'py-2', className)}
                      {...rest}
                    />
                  </Shell>
                  )
})
