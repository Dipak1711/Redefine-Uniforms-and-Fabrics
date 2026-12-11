import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

/**
 * Every data-entry form in this app is a page, never a pop-up dialog:
 * a back link, one card, and the actions pinned at the bottom of the card.
 */
export function FormPage({
  backTo,
  backLabel,
  title,
  sub,
  icon,
  footer,
  width = 'max-w-3xl',
  children,
}: {
  backTo: string
  backLabel: string
  title: string
  sub?: string
  icon?: ReactNode
  footer: ReactNode
  width?: string
  children: ReactNode
}) {
  return (
    <div className={cn('mx-auto w-full', width)}>
      <Link
        to={backTo}
        className="mb-3 inline-flex items-center gap-1.5 rounded-lg py-1 text-[12.5px] font-semibold text-slate-500 transition-colors hover:text-ink-800"
      >
        <ArrowLeft className="size-3.5" />
        {backLabel}
      </Link>

      <Card>
        <CardHead title={title} sub={sub} icon={icon} />
        <CardBody className="flex flex-col gap-4">{children}</CardBody>
        <footer className="flex items-center justify-end gap-2.5 rounded-b-xl2 border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 max-sm:[&>*]:flex-1 sm:px-5">
          {footer}
        </footer>
      </Card>
    </div>
  )
}
