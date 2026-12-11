import { useEffect, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

/**
 * Every data-entry form in this app is a full-width page, never a pop-up dialog:
 * a back link, one crisp card, and the actions pinned at the bottom of the card.
 */
export function FormPage({
  backTo,
  backLabel,
  title,
  sub,
  icon,
  footer,
  footerNote,
  onSubmit,
  width = 'w-full',
  children,
}: {
  backTo: string
  backLabel: string
  title: string
  sub?: string
  icon?: ReactNode
  footer: ReactNode
  footerNote?: ReactNode
  onSubmit?: () => void
  width?: string
  children: ReactNode
}) {
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const tag = (e.target as HTMLElement)?.tagName
        if (tag === 'SELECT') return
        e.preventDefault()
        navigate(backTo)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [backTo, navigate])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSubmit?.()
  }

  return (
      <div className={cn('w-full', width)}>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-[12.5px] font-semibold text-slate-500 transition-colors hover:bg-white/80 hover:text-ink-800"
          >
            <ArrowLeft className="size-3.5" />
            {backLabel}
          </Link>
          <span className="hidden items-center gap-1.5 text-[11px] text-slate-400 sm:inline-flex">
            Press <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-semibold text-slate-600">Esc</kbd> to go back
          </span>
        </div>

        <Card>
          <CardHead title={title} sub={sub} icon={icon} />
          <form onSubmit={handleSubmit}>
            <CardBody className="flex flex-col gap-3.5">{children}</CardBody>
            <footer className="flex flex-wrap items-center justify-between gap-3 rounded-b-xl2 border-t border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-5">
              <div className="hidden text-[12px] text-slate-500 sm:block">{footerNote}</div>
              <div className="ml-auto flex items-center gap-2.5 max-sm:w-full max-sm:[&>*]:flex-1">
                {footer}
              </div>
            </footer>
          </form>
        </Card>
      </div>
      )
}
