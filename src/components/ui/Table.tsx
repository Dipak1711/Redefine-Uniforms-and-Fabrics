import { useLayoutEffect, useRef } from 'react'
import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/**
 * Wide on desktop; on phones (< 768px) every row turns into a stacked card.
 * Column titles are copied from <thead> onto each cell as data-label, so a page
 * never has to think about mobile — see the `.rtable` rules in index.css.
 */
export function Table({
  children,
  minWidth = 620,
  className,
}: {
  children: ReactNode
  minWidth?: number
  className?: string
}) {
  const ref = useRef<HTMLTableElement>(null)

  useLayoutEffect(() => {
    const table = ref.current
    if (!table) return
    const heads = Array.from(table.querySelectorAll('thead th')).map(
      (th) => th.textContent?.trim() ?? '',
    )
    table.querySelectorAll('tbody tr').forEach((row) => {
      Array.from(row.children).forEach((cell, i) => {
        const td = cell as HTMLTableCellElement
        td.dataset.label = td.colSpan > 1 ? '' : (heads[i] ?? '')
      })
    })
  })

  return (
    <div className={cn('scroll-slim overflow-x-auto', className)}>
      <table
        ref={ref}
        className="rtable w-full border-collapse text-[13px]"
        style={{ minWidth }}
      >
        {children}
      </table>
    </div>
  )
}

export function Th({
  className,
  num,
  children,
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement> & { num?: boolean }) {
  return (
    <th
      className={cn(
        'whitespace-nowrap border-b border-slate-200/90 bg-slate-50/90 px-4 py-3 text-left',
        'text-[10.5px] font-bold uppercase tracking-[0.07em] text-slate-500',
        num && 'text-right',
        className,
      )}
      {...rest}
    >
      {children}
    </th>
  )
}

export function Td({
  className,
  num,
  children,
  ...rest
}: TdHTMLAttributes<HTMLTableCellElement> & { num?: boolean }) {
  return (
    <td
      className={cn(
        'border-b border-slate-100/90 px-4 py-3 align-middle text-[13px] text-slate-700',
        num && 'tnum text-right',
        className,
      )}
      {...rest}
    >
      {children}
    </td>
  )
}

export function Tr({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <tr
      className={cn(
        'transition-colors duration-150 even:bg-slate-50/35 hover:bg-ink-50/45',
        className,
      )}
    >
      {children}
    </tr>
  )
}

export function Tfoot({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <tfoot className={cn('bg-ink-50/50 font-semibold text-ink-900', className)}>{children}</tfoot>
  )
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-slate-500">
        {children}
      </td>
    </tr>
  )
}
