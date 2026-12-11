import type { Invoice } from '@/types'
import { useStore } from '@/store/StoreContext'
import { locName } from '@/store/selectors'
import { BILL_LABEL, dateLong, moneyExact } from '@/lib/format'
import { amountInWords } from '@/lib/words'

/** A4-ready invoice. Used for the on-screen preview and for printing. */
export function InvoiceSheet({ invoice }: { invoice: Invoice }) {
  const { data } = useStore()
  const co = data.meta.company
  const school = data.schools.find((s) => s.id === invoice.schoolId)
  const isB2B = invoice.type === 'B2B'

  return (
    <article className="force-light mx-auto w-full max-w-[760px] bg-white p-6 text-[12px] leading-relaxed text-ink-950 sm:p-8">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink-800 pb-4">
        <div className="min-w-0">
          <h2 className="font-display text-[20px] font-bold text-ink-800">{co.name}</h2>
          <p className="mt-1 max-w-[20rem] text-[11.5px] text-slate-600">{co.address}</p>
          <p className="mt-1 text-[11.5px] text-slate-600">
            GSTIN: <b className="text-ink-900">{co.gstin}</b> · {co.phone}
          </p>
          <p className="text-[11.5px] text-slate-600">{co.email}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-[13px] font-bold uppercase tracking-[0.14em] text-maroon-600">
            Tax Invoice
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {BILL_LABEL[invoice.type]}
          </p>
          <p className="tnum mt-2 text-[13px] font-bold text-ink-900">{invoice.no}</p>
          <p className="text-[11.5px] text-slate-600">{dateLong(invoice.date)}</p>
        </div>
      </header>

      {/* Parties */}
      <section className="grid gap-4 border-b border-slate-200 py-4 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            {isB2B ? 'Billed to (School)' : 'Billed to'}
          </p>
          {isB2B && school ? (
            <>
              <p className="mt-1 text-[13px] font-semibold text-ink-900">{school.name}</p>
              <p className="text-[11.5px] text-slate-600">
                {school.contact} · {school.phone}
              </p>
              <p className="text-[11.5px] text-slate-600">
                {school.city} · {school.students} students
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 text-[13px] font-semibold text-ink-900">
                {invoice.customer.name || 'Walk-in customer'}
              </p>
              {invoice.customer.phone ? (
                <p className="text-[11.5px] text-slate-600">{invoice.customer.phone}</p>
              ) : null}
              {invoice.customer.student ? (
                <p className="text-[11.5px] text-slate-600">
                  Student: {invoice.customer.student}
                  {invoice.customer.grade ? ` · Class ${invoice.customer.grade}` : ''}
                </p>
              ) : null}
              {school ? <p className="text-[11.5px] text-slate-600">{school.name}</p> : null}
            </>
          )}
        </div>
        <div className="sm:text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            Billing counter
          </p>
          <p className="mt-1 text-[13px] font-semibold text-ink-900">
            {locName(data, invoice.locationId)}
          </p>
          <p className="text-[11.5px] text-slate-600">Device: {invoice.device}</p>
          <p className="text-[11.5px] text-slate-600">Payment: {invoice.payMode}</p>
        </div>
      </section>

      {/* Lines */}
      <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-[11.5px]">
        <thead>
          <tr className="bg-slate-100">
            <th className="border-b border-slate-300 px-2 py-2 text-left font-semibold">#</th>
            <th className="border-b border-slate-300 px-2 py-2 text-left font-semibold">Item</th>
            <th className="border-b border-slate-300 px-2 py-2 text-left font-semibold">Size</th>
            <th className="border-b border-slate-300 px-2 py-2 text-left font-semibold">HSN</th>
            <th className="border-b border-slate-300 px-2 py-2 text-right font-semibold">Qty</th>
            <th className="border-b border-slate-300 px-2 py-2 text-right font-semibold">Rate</th>
            <th className="border-b border-slate-300 px-2 py-2 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((l, i) => (
            <tr key={l.itemId + i}>
              <td className="border-b border-slate-200 px-2 py-1.5 text-slate-500">{i + 1}</td>
              <td className="border-b border-slate-200 px-2 py-1.5 font-medium">{l.name}</td>
              <td className="border-b border-slate-200 px-2 py-1.5">{l.size}</td>
              <td className="border-b border-slate-200 px-2 py-1.5 text-slate-500">{l.hsn}</td>
              <td className="tnum border-b border-slate-200 px-2 py-1.5 text-right">{l.qty}</td>
              <td className="tnum border-b border-slate-200 px-2 py-1.5 text-right">
                {moneyExact(l.rate)}
              </td>
              <td className="tnum border-b border-slate-200 px-2 py-1.5 text-right font-semibold">
                {moneyExact(l.qty * l.rate)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      {/* Totals */}
      <section className="mt-4 flex flex-wrap justify-between gap-6">
        <div className="max-w-[20rem] text-[10.5px] leading-relaxed text-slate-600">
          <p className="mb-1 text-[11px] font-semibold text-ink-900">Amount in words</p>
          <p className="mb-3 text-[11px] font-medium text-ink-800">
            {amountInWords(invoice.total)}
          </p>
          <p className="font-semibold text-ink-900">Terms</p>
          <p>
            Goods once sold are exchangeable in unused condition within 7 days against this bill.
            Size exchange subject to stock availability.
          </p>
          {invoice.note ? <p className="mt-2 italic">Note: {invoice.note}</p> : null}
        </div>

        <div className="ml-auto w-full max-w-[16rem]">
          <div className="tnum flex justify-between py-1">
            <span className="text-slate-600">Sub total</span>
            <span className="font-medium">{moneyExact(invoice.subTotal)}</span>
          </div>
          {invoice.discount > 0 ? (
            <div className="tnum flex justify-between py-1">
              <span className="text-slate-600">Discount</span>
              <span className="font-medium">− {moneyExact(invoice.discount)}</span>
            </div>
          ) : null}
          <div className="tnum flex justify-between py-1">
            <span className="text-slate-600">GST @ {invoice.gstRate}%</span>
            <span className="font-medium">{moneyExact(invoice.gst)}</span>
          </div>
          <div className="tnum mt-1.5 flex items-baseline justify-between border-t-2 border-ink-800 pt-2">
            <span className="font-display text-[13px] font-bold text-ink-800">Grand total</span>
            <span className="font-display text-[17px] font-bold text-ink-900">
              {moneyExact(invoice.total)}
            </span>
          </div>
          <div className="mt-12 border-t border-slate-300 pt-1.5 text-center text-[10.5px] text-slate-600">
            For {co.name}
          </div>
        </div>
      </section>
    </article>
  )
}
