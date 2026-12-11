import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-xl2 border border-slate-200/85 bg-white shadow-card',
        'transition-shadow duration-200 hover:shadow-lift/60',
        className,
      )}
    >
      {children}
    </section>
  )
}

export function CardHead({
  title,
  sub,
  icon,
  actions,
  className,
}: {
  title: ReactNode
  sub?: ReactNode
  icon?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <header
      className={cn(
        'flex flex-wrap items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50/40 px-4 py-3 sm:px-5',
        className,
      )}
    >
      {icon ? (
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ink-50 to-ink-100/80 text-ink-600 ring-1 ring-inset ring-ink-200/60">
            {icon}
          </span>
      ) : null}
          <div className="min-w-[8rem] flex-1">
            <h2 className="text-[14.5px] font-semibold text-ink-900">{title}</h2>
            {sub ? <p className="mt-0.5 text-[12px] text-slate-500">{sub}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
      )
}

      export function CardBody({className, children}: {className ?: string; children: ReactNode }) {
  return <div className={cn('p-4 sm:p-5', className)}>{children}</div>
}
