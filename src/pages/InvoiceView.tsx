import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, CloudOff, FileWarning, Printer } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { InvoiceSheet } from '@/components/InvoiceSheet'
import { Badge, BILL_TONE } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { BILL_SHORT, dateLong, money } from '@/lib/format'

/**
 * Full-page invoice — opened in its own tab from the billing counter and the
 * invoice register. Printing from here produces a clean A4 sheet, and the
 * browser's print dialog saves it as a PDF.
 */
export default function InvoiceView() {
  const { id } = useParams<{ id: string }>()
  const [params] = useSearchParams()
  const { data } = useStore()
  const invoice = data.invoices.find((i) => i.id === id)

  useEffect(() => {
    if (!invoice) return
    document.title = `${invoice.no} — ${data.meta.company.name}`
  }, [invoice, data.meta.company.name])

  // Opened with ?print=1 straight after saving a bill.
  useEffect(() => {
    if (!invoice || params.get('print') !== '1') return
    const t = window.setTimeout(() => window.print(), 500)
    return () => window.clearTimeout(t)
  }, [invoice, params])

  if (!invoice) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 px-4">
        <div className="flex max-w-sm flex-col items-center gap-3 rounded-xl2 border border-slate-200 bg-white px-8 py-12 text-center shadow-card">
          <span className="grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
            <FileWarning className="size-6" />
          </span>
          <p className="text-[15px] font-semibold text-ink-900">Invoice not found</p>
          <p className="text-[12.5px] leading-relaxed text-slate-500">
            It may have been cleared from this device, or this link came from another machine —
            bills live on the device that raised them.
          </p>
          <Link to="/invoices" className={buttonClass('primary', 'md', 'mt-1')}>
            Open invoice register
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-200/60">
      <header className="no-print sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[880px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
          <Link
            to="/invoices"
            aria-label="Back to invoice register"
            className="grid size-10 shrink-0 place-items-center rounded-lg text-ink-700 transition-colors hover:bg-slate-100"
          >
            <ArrowLeft className="size-5" />
          </Link>

          <div className="min-w-[9rem] flex-1">
            <h1 className="text-[17px] font-semibold leading-tight text-ink-900">{invoice.no}</h1>
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              {dateLong(invoice.date)} · {money(invoice.total)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone={BILL_TONE[invoice.type]}>{BILL_SHORT[invoice.type]}</Badge>
            {invoice.synced ? (
              <Badge tone="green">
                <CheckCircle2 className="size-3" />
                Synced
              </Badge>
            ) : (
              <Badge tone="amber">
                <CloudOff className="size-3" />
                On this device
              </Badge>
            )}
            <Button variant="gold" onClick={() => window.print()}>
              <Printer className="size-4" />
              Print / Save as PDF
            </Button>
          </div>
        </div>
      </header>

      <main className="px-3 py-5 sm:px-6 sm:py-8">
        <div className="print-page mx-auto w-full max-w-[820px] overflow-hidden rounded-xl2 border border-slate-200 bg-white shadow-lift">
          <InvoiceSheet invoice={invoice} />
        </div>
        <p className="no-print mx-auto mt-4 max-w-[820px] text-center text-[12px] text-slate-500">
          In the print dialog choose <b>Save as PDF</b> for a soft copy, or your counter printer for
          a hard copy. Only the bill prints — this toolbar is left out.
        </p>
      </main>
    </div>
  )
}
