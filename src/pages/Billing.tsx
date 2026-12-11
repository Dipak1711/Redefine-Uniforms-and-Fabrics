import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  CloudOff,
  ExternalLink,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Zap,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import type { BillType, Invoice, InvoiceLine, PayMode } from '@/types'
import { stockAt } from '@/store/selectors'
import { BILL_SHORT, money, moneyExact } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { Empty, Notice, Segmented } from '@/components/ui/Bits'
import { useToast } from '@/components/ui/Toast'
import { openInvoiceTab } from '@/lib/invoiceWindow'
import { cn } from '@/lib/utils'

interface CartLine {
  itemId: string
  qty: number
  rate: number
}

const PAY_MODES: PayMode[] = ['Cash', 'UPI', 'Card', 'Credit']

export default function Billing() {
  const { data, actions } = useStore()
  const toast = useToast()

  const activeLoc = data.locations.find((l) => l.id === data.meta.activeLocation) ?? data.locations[0]

  const defaultType: BillType =
    activeLoc?.kind === 'camp' ? 'CAMP' : activeLoc?.kind === 'godown' ? 'B2B' : 'SHOWROOM'

  const [type, setType] = useState<BillType>(defaultType)
  const [schoolId, setSchoolId] = useState<string>(data.schools[0]?.id ?? '')
  const [customer, setCustomer] = useState({ name: '', phone: '', student: '', grade: '' })
  const [search, setSearch] = useState('')
  const [size, setSize] = useState('all')
  const [cart, setCart] = useState<CartLine[]>([])
  const [discount, setDiscount] = useState(0)
  const [payMode, setPayMode] = useState<PayMode>('Cash')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState<Invoice | null>(null)

  const searchRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  // Follow the location the user picked in the top bar.
  useEffect(() => {
    setType(defaultType)
  }, [defaultType])

  const needsSchool = type === 'B2B' || type === 'CAMP'

  /* ---------------- item picker ---------------- */
  const pickable = useMemo(() => {
    const q = search.trim().toLowerCase()
    return data.items
      .filter((i) => (needsSchool || schoolId ? i.schoolId === schoolId : true))
      .filter((i) => (size === 'all' ? true : i.size === size))
      .filter((i) => (q ? `${i.name} ${i.size}`.toLowerCase().includes(q) : true))
      .map((i) => ({ item: i, onHand: stockAt(i, activeLoc.id) }))
  }, [data.items, needsSchool, schoolId, size, search, activeLoc.id])

  const sizes = useMemo(
    () => [...new Set(data.items.filter((i) => i.schoolId === schoolId).map((i) => i.size))].sort(),
    [data.items, schoolId],
  )

  /* ---------------- cart maths ---------------- */
  const lines = useMemo(
    () =>
      cart
        .map((c) => {
          const item = data.items.find((i) => i.id === c.itemId)
          return item ? { ...c, item } : null
        })
        .filter((x): x is CartLine & { item: (typeof data.items)[number] } => Boolean(x)),
    [cart, data.items],
  )

  const subTotal = lines.reduce((a, l) => a + l.qty * l.rate, 0)
  const pieces = lines.reduce((a, l) => a + l.qty, 0)
  const gstRate = data.meta.gstRate
  const taxable = Math.max(0, subTotal - discount)
  const gst = Math.round((taxable * gstRate) / 100)
  const total = taxable + gst

  function addItem(itemId: string) {
    const item = data.items.find((i) => i.id === itemId)
    if (!item) return
    const onHand = stockAt(item, activeLoc.id)
    const inCart = cart.find((c) => c.itemId === itemId)?.qty ?? 0
    if (inCart + 1 > onHand) {
      toast(`Only ${onHand} pcs of ${item.name} size ${item.size} at this counter.`, 'err')
      return
    }
    setCart((prev) => {
      const found = prev.find((c) => c.itemId === itemId)
      if (found) return prev.map((c) => (c.itemId === itemId ? { ...c, qty: c.qty + 1 } : c))
      return [...prev, { itemId, qty: 1, rate: item.price }]
    })
  }

  function setQty(itemId: string, qty: number) {
    const item = data.items.find((i) => i.id === itemId)
    if (!item) return
    const onHand = stockAt(item, activeLoc.id)
    const next = Math.max(0, Math.min(qty, onHand))
    if (qty > onHand) toast(`Stock at this counter is ${onHand} pcs.`, 'err')
    if (next === 0) {
      setCart((prev) => prev.filter((c) => c.itemId !== itemId))
      return
    }
    setCart((prev) => prev.map((c) => (c.itemId === itemId ? { ...c, qty: next } : c)))
  }

  function setRate(itemId: string, rate: number) {
    setCart((prev) => prev.map((c) => (c.itemId === itemId ? { ...c, rate: Math.max(0, rate) } : c)))
  }

  function resetBill() {
    setCart([])
    setDiscount(0)
    setNote('')
    setCustomer({ name: '', phone: '', student: '', grade: '' })
    setSearch('')
    setSize('all')
    searchRef.current?.focus()
  }

  function saveBill() {
    if (lines.length === 0) {
      toast('Add at least one item to the bill.', 'err')
      return
    }
    if (needsSchool && !schoolId) {
      toast('Select the school for this bill.', 'err')
      return
    }
    if (discount > subTotal) {
      toast('Discount cannot be more than the item total.', 'err')
      return
    }

    const invLines: InvoiceLine[] = lines.map((l) => ({
      itemId: l.itemId,
      name: l.item.name,
      size: l.item.size,
      hsn: l.item.hsn,
      qty: l.qty,
      rate: l.rate,
    }))

    const invoice = actions.saveInvoice({
      type,
      locationId: activeLoc.id,
      schoolId: needsSchool || schoolId ? schoolId : null,
      customer,
      lines: invLines,
      discount,
      gstRate,
      subTotal,
      gst,
      total,
      payMode,
      note,
    })

    setSaved(invoice)
    resetBill()
    toast(`${invoice.no} saved · ${money(invoice.total)} · opening the invoice`, 'ok')
    // The invoice opens as its own page in a new tab, ready to print or save as PDF.
    openInvoiceTab(invoice.id, true)
  }

  // F9 saves the bill — the counter never has to reach for the mouse.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F9') {
        e.preventDefault()
        saveBill()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="grid items-start gap-4 pb-24 xl:grid-cols-[minmax(0,1.6fr)_minmax(330px,1fr)] xl:pb-0">
      {/* ================= LEFT: picker ================= */}
      <div className="flex flex-col gap-4">
        <Card>
          <CardBody className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Segmented
                value={type}
                onChange={setType}
                options={[
                  { value: 'B2B', label: 'B2B bulk' },
                  { value: 'SHOWROOM', label: 'Showroom' },
                  { value: 'CAMP', label: 'School camp' },
                ]}
              />
              <Badge tone={activeLoc?.kind === 'camp' ? 'gold' : 'ink'}>
                Counter: {activeLoc?.name}
              </Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <SelectField
                label={needsSchool ? 'School (required)' : 'School uniform set'}
                value={schoolId}
                onChange={(e) => {
                  setSchoolId(e.target.value)
                  setSize('all')
                }}
              >
                {data.schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </SelectField>

              <div className="relative">
                <TextField
                  ref={searchRef}
                  label="Find item — type and press Enter"
                  placeholder="shirt, pant, size 28…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && pickable.length > 0) {
                      const first = pickable.find((p) => p.onHand > 0)
                      if (first) {
                        addItem(first.item.id)
                        setSearch('')
                      }
                    }
                  }}
                  className="pl-9"
                />
                <Search className="pointer-events-none absolute left-3 top-[37px] size-4 text-slate-400" />
              </div>
            </div>

            {sizes.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11.5px] font-semibold text-slate-500">Size</span>
                {['all', ...sizes].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={cn(
                      'h-9 min-w-10 rounded-lg px-3 text-[12.5px] font-semibold transition-colors',
                      size === s
                        ? 'bg-ink-800 text-white'
                        : 'bg-slate-100 text-ink-700 hover:bg-slate-200',
                    )}
                  >
                    {s === 'all' ? 'All' : s}
                  </button>
                ))}
              </div>
            ) : null}
          </CardBody>
        </Card>

        <Card>
          <CardHead
            title="Tap an item to add it"
            sub={`${pickable.length} items · stock shown for ${activeLoc?.name}`}
            icon={<Zap className="size-[18px]" />}
          />
          <CardBody>
            {pickable.length === 0 ? (
              <Empty
                title="No items match"
                sub="Clear the search or pick another size. New uniform items are added in Godown Stock."
                icon={<Search className="size-6" />}
              />
            ) : (
              <div className="scroll-slim grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:max-h-[460px] xl:overflow-y-auto xl:pr-1">
                {pickable.map(({ item, onHand }) => {
                  const out = onHand <= 0
                  const inCart = cart.find((c) => c.itemId === item.id)?.qty ?? 0
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={out}
                      onClick={() => addItem(item.id)}
                      className={cn(
                        'relative flex min-h-[94px] flex-col gap-1 rounded-xl border p-3 text-left transition-all duration-150',
                        out
                          ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                          : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-ink-400 hover:shadow-lift active:translate-y-0',
                        inCart > 0 && 'border-ink-500 ring-1 ring-ink-500/30',
                      )}
                    >
                      {inCart > 0 ? (
                        <span className="tnum absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-ink-800 text-[10.5px] font-bold text-white">
                          {inCart}
                        </span>
                      ) : null}
                      <span className="pr-6 text-[12.5px] font-semibold leading-tight text-ink-900">
                        {item.name}
                      </span>
                      <span className="text-[11.5px] text-slate-500">Size {item.size}</span>
                      <span className="mt-auto flex items-center justify-between gap-2">
                        <b className="tnum text-[13px] font-bold text-ink-900">{money(item.price)}</b>
                        <span
                          className={cn(
                            'tnum rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold',
                            out
                              ? 'bg-rose-50 text-rose-700'
                              : onHand <= 5
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-emerald-700',
                          )}
                        >
                          {out ? 'Out' : `${onHand} pcs`}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* ================= RIGHT: cart ================= */}
      <div id="bill-cart" className="flex scroll-mt-4 flex-col gap-4 xl:sticky xl:top-[88px]">
        <Card>
          <CardHead
            title={`${BILL_SHORT[type]} bill`}
            sub={`${pieces} pcs · ${lines.length} line${lines.length === 1 ? '' : 's'}`}
            icon={<ShoppingCart className="size-[18px]" />}
            actions={
              lines.length > 0 ? (
                <Button variant="subtle" size="sm" onClick={resetBill}>
                  <Trash2 className="size-3.5" />
                  Clear
                </Button>
              ) : null
            }
          />

          <CardBody className="flex flex-col gap-3.5">
            {/* last saved bill — the invoice itself opens in its own tab */}
            {saved ? (
              <div className="anim-rise flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[12.5px] text-emerald-900">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                  <span>
                    <b>{saved.no}</b> saved · {money(saved.total)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => openInvoiceTab(saved.id)}
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-900"
                >
                  <ExternalLink className="size-3.5" />
                  Open invoice
                </button>
              </div>
            ) : null}

            {/* customer block */}
            {type === 'B2B' ? (
              <Notice tone="ink">
                Single consolidated invoice for{' '}
                <b>{data.schools.find((s) => s.id === schoolId)?.name ?? 'the school'}</b>. Rates are
                editable per line for bulk pricing.
              </Notice>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                <TextField
                  label="Parent name"
                  placeholder="e.g. Mehul Patel"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                />
                <TextField
                  label="Mobile"
                  inputMode="tel"
                  placeholder="98xxx xxxxx"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                />
                <TextField
                  label="Student"
                  placeholder="Student name"
                  value={customer.student}
                  onChange={(e) => setCustomer({ ...customer, student: e.target.value })}
                />
                <TextField
                  label="Class"
                  placeholder="e.g. 5-B"
                  value={customer.grade}
                  onChange={(e) => setCustomer({ ...customer, grade: e.target.value })}
                />
              </div>
            )}

            {/* cart lines */}
            {lines.length === 0 ? (
              <Empty
                title="No items yet"
                sub="Tap items on the left, or type a name and press Enter."
                icon={<ShoppingCart className="size-6" />}
              />
            ) : (
              <div className="scroll-slim -mx-1 max-h-[290px] overflow-y-auto px-1">
                {lines.map((l) => (
                  <div
                    key={l.itemId}
                    className="flex flex-wrap items-center gap-2 border-b border-slate-100 py-2.5 last:border-0"
                  >
                    <div className="min-w-[8rem] flex-1">
                      <p className="text-[13px] font-semibold text-ink-900">{l.item.name}</p>
                      <p className="text-[11.5px] text-slate-500">
                        Size {l.item.size} · {stockAt(l.item, activeLoc.id)} in stock
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Reduce quantity"
                        onClick={() => setQty(l.itemId, l.qty - 1)}
                        className="grid size-8 place-items-center rounded-lg border border-slate-200 text-ink-800 transition-colors hover:bg-slate-100"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <input
                        aria-label="Quantity"
                        value={l.qty}
                        onChange={(e) => setQty(l.itemId, Number(e.target.value) || 0)}
                        inputMode="numeric"
                        className="tnum h-8 w-12 rounded-lg border border-slate-200 text-center text-[13px] font-semibold"
                      />
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQty(l.itemId, l.qty + 1)}
                        className="grid size-8 place-items-center rounded-lg border border-slate-200 text-ink-800 transition-colors hover:bg-slate-100"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>

                    <input
                      aria-label={`Rate for ${l.item.name}`}
                      value={l.rate}
                      onChange={(e) => setRate(l.itemId, Number(e.target.value) || 0)}
                      inputMode="numeric"
                      className="tnum h-8 w-20 rounded-lg border border-slate-200 px-2 text-right text-[13px]"
                    />

                    <span className="tnum ml-auto w-[5.5rem] text-right text-[13px] font-bold text-ink-900">
                      {money(l.qty * l.rate)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* totals */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <TextField
                label="Discount (₹)"
                inputMode="numeric"
                value={discount || ''}
                placeholder="0"
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
              />
              <SelectField
                label="Payment mode"
                value={payMode}
                onChange={(e) => setPayMode(e.target.value as PayMode)}
              >
                {PAY_MODES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </SelectField>
            </div>

            <div className="flex flex-col gap-1.5 text-[13px]">
              <div className="flex justify-between text-slate-500">
                <span>Sub total</span>
                <b className="tnum font-semibold text-ink-900">{moneyExact(subTotal)}</b>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-slate-500">
                  <span>Discount</span>
                  <b className="tnum font-semibold text-ink-900">− {moneyExact(discount)}</b>
                </div>
              ) : null}
              <div className="flex justify-between text-slate-500">
                <span>GST @ {gstRate}%</span>
                <b className="tnum font-semibold text-ink-900">{moneyExact(gst)}</b>
              </div>
              <div className="mt-1 flex items-baseline justify-between border-t-2 border-ink-800 pt-2.5">
                <span className="font-display text-[15px] font-semibold text-ink-800">
                  Grand total
                </span>
                <b className="tnum font-display text-[24px] font-bold text-ink-900">
                  {money(total)}
                </b>
              </div>
            </div>

            <Button variant="gold" size="lg" block onClick={saveBill} disabled={lines.length === 0}>
              Save bill &amp; print
              <kbd className="ml-1 rounded bg-ink-900/15 px-1.5 py-0.5 text-[11px] font-bold">F9</kbd>
            </Button>

            <Notice tone="gold" icon={<CloudOff className="size-4" />}>
              Saved straight onto this device. At camps with no internet, keep billing — use{' '}
              <b>Offline Sync</b> to push everything to the main system later.
            </Notice>
          </CardBody>
        </Card>
      </div>

      {/* Phones & tablets: running total pinned to the bottom, one tap to the bill */}
      {lines.length > 0 ? (
        <div className="no-print anim-rise fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-slate-200 bg-white/95 px-3.5 py-3 shadow-float backdrop-blur xl:hidden">
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {pieces} pcs · {lines.length} line{lines.length === 1 ? '' : 's'}
            </p>
            <p className="tnum font-display text-[20px] font-bold text-ink-900">{money(total)}</p>
          </div>
          <Button
            variant="gold"
            size="lg"
            onClick={() =>
              document.getElementById('bill-cart')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          >
            Review bill
          </Button>
        </div>
      ) : null}
    </div>
  )
}
