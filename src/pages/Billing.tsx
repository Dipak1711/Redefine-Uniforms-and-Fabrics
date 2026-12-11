import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  CloudOff,
  ExternalLink,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  X,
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
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)

  const searchRef = useRef<HTMLInputElement>(null)
  const searchBoxRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  // Close search dropdown on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  // Follow the location the user picked in the top bar.
  useEffect(() => {
    setType(defaultType)
  }, [defaultType])

  const needsSchool = type === 'B2B' || type === 'CAMP'

  /* ---------------- item picker ---------------- */
  const pickable = useMemo(() => {
    const tokens = search.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return data.items
      .filter((i) => (needsSchool || schoolId ? i.schoolId === schoolId : true))
      .filter((i) => (size === 'all' ? true : i.size === size))
      .filter((i) => {
        if (tokens.length === 0) return true
        const hay = `${i.name} size ${i.size} ${i.hsn}`.toLowerCase()
        return tokens.every((t) => hay.includes(t))
      })
      .map((i) => ({ item: i, onHand: stockAt(i, activeLoc.id) }))
  }, [data.items, needsSchool, schoolId, size, search, activeLoc.id])

  /* ---------------- related product recommendations ---------------- */
  const recommendations = useMemo(() => {
    const q = search.trim().toLowerCase()
    const inCartIds = new Set(cart.map((c) => c.itemId))
    const matchIds = new Set(q ? pickable.map((p) => p.item.id) : [])

    // Anchor items: either current search matches or items already in cart
    const anchorItems = q
      ? pickable.map((p) => p.item)
      : cart
          .map((c) => data.items.find((i) => i.id === c.itemId))
          .filter((x): x is (typeof data.items)[number] => Boolean(x))

    if (anchorItems.length === 0 && size === 'all') return []

    const anchorSizes = new Set(
      size !== 'all' ? [size] : anchorItems.slice(0, 3).map((i) => i.size),
    )
    const anchorNames = new Set(anchorItems.map((i) => i.name))
    const anchorIds = new Set(anchorItems.map((i) => i.id))

    // Co-purchase frequency from past invoices
    const coScore = new Map<string, number>()
    for (const inv of data.invoices) {
      const ids = inv.lines.map((l) => l.itemId)
      if (ids.some((id) => anchorIds.has(id))) {
        for (const id of ids) {
          if (!anchorIds.has(id)) coScore.set(id, (coScore.get(id) ?? 0) + 1)
        }
      }
    }

    // Check if any matched item is out of stock -> suggest nearby sizes of same product
    const outOfStockNames = new Set(
      pickable.filter((p) => p.onHand <= 0).map((p) => p.item.name),
    )

    const schoolPool = data.items.filter((i) =>
      needsSchool || schoolId ? i.schoolId === schoolId : true,
    )

    const scored: { item: (typeof data.items)[number]; onHand: number; reason: string; score: number }[] = []

    for (const item of schoolPool) {
      const onHand = stockAt(item, activeLoc.id)
      if (onHand <= 0) continue
      if (inCartIds.has(item.id)) continue
      if (matchIds.has(item.id)) continue

      let score = 0
      let reason = ''

      // 1. Alternate available size for an out-of-stock match
      if (outOfStockNames.has(item.name)) {
        score += 90
        reason = `In stock · Size ${item.size}`
      }

      // 2. Complementary garment in the exact same size (uniform set pairing)
      if (!anchorNames.has(item.name) && anchorSizes.has(item.size)) {
        const targetSize = [...anchorSizes][0]
        score += 75
        if (!reason) reason = `Pairs in Size ${targetSize}`
      } else if (!anchorNames.has(item.name) && anchorItems.length > 0) {
        score += 20
        if (!reason) reason = 'Same school set'
      }

      // 3. Co-purchased in past bills
      const co = coScore.get(item.id) ?? 0
      if (co > 0) {
        score += 40 + co * 10
        reason = 'Often bought together'
      }

      if (score > 0) {
        scored.push({ item, onHand, reason, score })
      }
    }

    // Deduplicate by garment name when many sizes match so recommendations are diverse
    scored.sort((a, b) => b.score - a.score || b.onHand - a.onHand)
    const seenGarment = new Set<string>()
    const diverse: typeof scored = []
    for (const entry of scored) {
      if (seenGarment.has(entry.item.name) && diverse.length >= 2) continue
      seenGarment.add(entry.item.name)
      diverse.push(entry)
      if (diverse.length >= 4) break
    }
    return diverse
  }, [search, pickable, cart, data.items, data.invoices, needsSchool, schoolId, size, activeLoc.id])

  const dropdownItems = useMemo(() => {
    const q = search.trim()
    const matches = q ? pickable.filter((p) => p.onHand > 0).slice(0, 5) : []
    return [
      ...matches.map((m) => ({ kind: 'match' as const, item: m.item, onHand: m.onHand, reason: '' })),
      ...recommendations.map((r) => ({
        kind: 'rec' as const,
        item: r.item,
        onHand: r.onHand,
        reason: r.reason,
      })),
    ]
  }, [search, pickable, recommendations])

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
        <Card className="overflow-visible">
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

            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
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

              <div ref={searchBoxRef} className="relative">
                <TextField
                  ref={searchRef}
                  label="Find item — type and press Enter"
                  placeholder="shirt, pant, size 28…"
                  value={search}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setDropdownOpen(true)
                    setActiveIdx(-1)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' && dropdownItems.length > 0) {
                      e.preventDefault()
                      setDropdownOpen(true)
                      setActiveIdx((prev) => (prev + 1) % dropdownItems.length)
                      return
                    }
                    if (e.key === 'ArrowUp' && dropdownItems.length > 0) {
                      e.preventDefault()
                      setDropdownOpen(true)
                      setActiveIdx((prev) => (prev <= 0 ? dropdownItems.length - 1 : prev - 1))
                      return
                    }
                    if (e.key === 'Escape') {
                      setDropdownOpen(false)
                      setActiveIdx(-1)
                      return
                    }
                    if (e.key === 'Enter') {
                      if (activeIdx >= 0 && dropdownItems[activeIdx]) {
                        e.preventDefault()
                        addItem(dropdownItems[activeIdx].item.id)
                        setSearch('')
                        setActiveIdx(-1)
                        return
                      }
                      if (pickable.length > 0) {
                        const first = pickable.find((p) => p.onHand > 0)
                        if (first) {
                          addItem(first.item.id)
                          setSearch('')
                          setActiveIdx(-1)
                        }
                      }
                    }
                  }}
                  prefixIcon={<Search className="size-4" />}
                  suffix={
                    search ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('')
                          setActiveIdx(-1)
                          searchRef.current?.focus()
                        }}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-400 hover:text-ink-700"
                      >
                        <X className="size-3" />
                        Clear
                      </button>
                    ) : null
                  }
                />

                {dropdownOpen && search.trim().length > 0 ? (
                  <div className="anim-pop scroll-slim absolute inset-x-0 top-[calc(100%+6px)] z-30 max-h-[340px] overflow-y-auto rounded-xl border border-slate-200/95 bg-white p-1.5 shadow-float">
                    {search.trim().length > 0 ? (
                      <div>
                        <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                          Matching items
                        </p>
                        {pickable.filter((p) => p.onHand > 0).length === 0 ? (
                          <p className="px-2.5 py-2 text-[12px] text-slate-500">
                            No in-stock match for “{search.trim()}”.
                          </p>
                        ) : (
                          pickable
                            .filter((p) => p.onHand > 0)
                            .slice(0, 5)
                            .map((m, idx) => {
                              const isHighlighted = activeIdx === idx
                              return (
                                <button
                                  key={m.item.id}
                                  type="button"
                                  onClick={() => {
                                    addItem(m.item.id)
                                    setSearch('')
                                    setActiveIdx(-1)
                                    searchRef.current?.focus()
                                  }}
                                  className={cn(
                                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                                    isHighlighted ? 'bg-ink-50' : 'hover:bg-slate-50',
                                  )}
                                >
                                  <div className="min-w-0">
                                    <p className="truncate text-[13px] font-semibold text-ink-900">
                                      {m.item.name}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                      Size {m.item.size} · {m.onHand} pcs available
                                    </p>
                                  </div>
                                  <div className="flex shrink-0 items-center gap-2">
                                    <span className="tnum text-[12.5px] font-bold text-ink-900">
                                      {money(m.item.price)}
                                    </span>
                                    <span className="grid size-6 place-items-center rounded-md bg-gold-100 text-gold-800">
                                      <Plus className="size-3.5" />
                                    </span>
                                  </div>
                                </button>
                              )
                            })
                        )}
                      </div>
                    ) : null}

                    {recommendations.length > 0 ? (
                      <div
                        className={cn(
                          search.trim().length > 0 && 'mt-1.5 border-t border-slate-100 pt-1.5',
                        )}
                      >
                        <p className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-600">
                          <Sparkles className="size-3 text-gold-500" />
                          Related product recommendations
                        </p>
                        {recommendations.map((r, rIdx) => {
                          const matchCount = search.trim()
                            ? pickable.filter((p) => p.onHand > 0).slice(0, 5).length
                            : 0
                          const isHighlighted = activeIdx === matchCount + rIdx
                          return (
                            <button
                              key={r.item.id}
                              type="button"
                              onClick={() => {
                                addItem(r.item.id)
                                searchRef.current?.focus()
                              }}
                              className={cn(
                                'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                                isHighlighted ? 'bg-gold-50' : 'hover:bg-gold-50/60',
                              )}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="truncate text-[13px] font-semibold text-ink-900">
                                    {r.item.name}
                                  </p>
                                  <span className="shrink-0 rounded-full bg-ink-50 px-1.5 py-0.5 text-[10px] font-semibold text-ink-600">
                                    {r.reason}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500">
                                  Size {r.item.size} · {r.onHand} pcs in stock
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <span className="tnum text-[12.5px] font-bold text-ink-900">
                                  {money(r.item.price)}
                                </span>
                                <span className="grid size-6 place-items-center rounded-md bg-ink-50 text-ink-700">
                                  <Plus className="size-3.5" />
                                </span>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    ) : null}
                  </div>
                ) : null}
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

        <Card className="flex flex-col">
          <CardHead
            title="Tap an item to add it"
            sub={`${pickable.length} items · stock shown for ${activeLoc?.name}`}
            icon={<Zap className="size-[18px]" />}
          />
          <CardBody className="scroll-slim h-[360px] overflow-y-auto overscroll-contain sm:h-[430px] xl:h-[460px]">
            {pickable.length === 0 ? (
              <div className="grid h-full place-items-center">
                <Empty
                  title="No items match"
                  sub="Clear the search or pick another size. New uniform items are added in Godown Stock."
                  icon={<Search className="size-6" />}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-0.5 sm:grid-cols-3 lg:grid-cols-4">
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
              <kbd className="ml-1 rounded bg-white/20 px-1.5 py-0.5 text-[11px] font-bold text-white">F9</kbd>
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
