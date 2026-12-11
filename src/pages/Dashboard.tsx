import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CloudOff,
  Factory,
  IndianRupee,
  Layers,
  ReceiptIndianRupee,
  Scissors,
  Store,
  Truck,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import {
  dailySales,
  lowStockItems,
  salesByType,
  stats,
  totalStock,
  fabricName,
} from '@/store/selectors'
import { BILL_SHORT, money, moneyShort, plural, qty as fmtQty, dateLong } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { BarList, Empty, Meter, Notice, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Th, Tr } from '@/components/ui/Table'
import { buttonClass } from '@/components/ui/Button'
import { sum } from '@/lib/utils'

export default function Dashboard() {
  const { data } = useStore()
  const s = stats(data)
  const week = dailySales(data)
  const channels = salesByType(data)
  const low = lowStockItems(data).slice(0, 6)
  const openJobs = data.jobwork.filter((j) => j.status !== 'CLOSED')
  const allocated = sum(data.allocations.map((a) => a.qty))

  const pipeline = [
    {
      n: 1,
      label: 'Fabric in godown',
      value: `${fmtQty(s.fabricMtr)} mtr`,
      sub: `${plural(data.fabrics.length, 'fabric type')}`,
      icon: Truck,
      to: '/purchase',
      badgeClass: 'bg-ink-50 text-ink-600 ring-ink-200/70',
      iconClass: 'text-ink-500',
    },
    {
      n: 2,
      label: 'Out for dyeing / stitching',
      value: String(s.openJobWork),
      sub: s.openJobWork === 1 ? 'open job work order' : 'open job work orders',
      icon: Factory,
      to: '/jobwork',
      badgeClass: 'bg-maroon-50 text-maroon-600 ring-maroon-200/70',
      iconClass: 'text-maroon-500',
    },
    {
      n: 3,
      label: 'Finished uniforms',
      value: fmtQty(s.finishedUnits),
      sub: 'pieces across all locations',
      icon: Boxes,
      to: '/stock',
      badgeClass: 'bg-teal-50 text-teal-700 ring-teal-100',
      iconClass: 'text-teal-600',
    },
    {
      n: 4,
      label: 'Allocated school-wise',
      value: fmtQty(allocated),
      sub: `${plural(data.schools.length, 'school')} tied up`,
      icon: Layers,
      to: '/schools',
      badgeClass: 'bg-gold-50 text-gold-700 ring-gold-200/70',
      iconClass: 'text-gold-600',
    },
    {
      n: 5,
      label: 'Billed & distributed',
      value: fmtQty(s.piecesSold),
      sub: `${plural(s.bills, 'invoice')} raised`,
      icon: ReceiptIndianRupee,
      to: '/invoices',
      badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
      iconClass: 'text-emerald-600',
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat
          label="Stock value on hand"
          value={moneyShort(s.stockValue)}
          sub="Fabric at cost + finished goods at cost"
          icon={<IndianRupee className="size-[17px]" />}
          tone="ink"
        />
        <Stat
          label="Billing today"
          value={money(s.todaySales)}
          sub={`${plural(s.todayBills, 'bill')} today · ${money(s.seasonSales)} this season`}
          icon={<ReceiptIndianRupee className="size-[17px]" />}
          tone="green"
        />
        <Stat
          label="Finished pieces"
          value={fmtQty(s.finishedUnits)}
          sub={`${plural(s.lowStock, 'SKU')} at or below re-order level`}
          icon={<Boxes className="size-[17px]" />}
          tone="gold"
        />
        <Stat
          label="Waiting to sync"
          value={String(s.pendingSync)}
          sub={
            s.pendingSync > 0
              ? `${plural(s.pendingSync, 'bill')} saved offline on this device`
              : 'Everything is pushed through'
          }
          icon={<CloudOff className="size-[17px]" />}
          tone={s.pendingSync > 0 ? 'amber' : 'teal'}
        />
      </div>

      {/* Pipeline */}
      <Card>
        <CardHead
          title="Production & distribution flow"
          sub="Fabric purchase → dyeing / stitching → godown → school allocation → billing"
          icon={<Scissors className="size-[18px]" />}
        />
        <CardBody className="p-3 sm:p-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-3">
            {pipeline.map((p, idx) => (
              <Link
                key={p.n}
                to={p.to}
                className={`group flex flex-col gap-1 rounded-xl border border-slate-200/80 bg-slate-50/55 p-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-ink-200 hover:bg-white hover:shadow-card sm:p-3.5 ${
                  idx === pipeline.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <p.icon className={`size-[17px] shrink-0 ${p.iconClass}`} />
                    <span
                      className={`grid size-5 place-items-center rounded-full text-[10px] font-bold ring-1 ring-inset ${p.badgeClass}`}
                    >
                      {p.n}
                    </span>
                  </span>
                  <ArrowRight className="size-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-500" />
                </div>
                <p className="mt-1.5 text-[10px] font-bold uppercase leading-snug tracking-[0.06em] text-slate-500">
                  {p.label}
                </p>
                <p className="tnum font-display text-[19px] leading-tight font-semibold text-ink-900 sm:text-[21px]">
                  {p.value}
                </p>
                <p className="text-[11px] leading-snug text-slate-500">{p.sub}</p>
              </Link>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Billing trend + channel split */ }
            < div className = "grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" >
            <Card>
              <CardHead
                title="Billing — last 7 days"
                sub="Every bill from this device, online or offline"
                actions={
                  <Link to="/invoices" className={buttonClass('ghost', 'sm')}>
                    All invoices
                  </Link>
                }
              />
              <CardBody>
                {s.bills === 0 ? (
                  <Empty
                    title="No bills raised yet"
                    sub="Open the billing counter and raise the first invoice — it works with or without internet."
                    icon={<ReceiptIndianRupee className="size-6" />}
                    action={
                      <Link to="/billing" className={buttonClass('gold', 'md')}>
                        Start billing
                      </Link>
                    }
                  />
                ) : (
              <div className="flex h-[200px] items-end gap-2 border-b border-slate-100 pb-2 sm:gap-3">
                {week.map((d, idx) => {
                  const max = Math.max(1, ...week.map((x) => x.amount))
                  const h = d.amount > 0 ? Math.max(8, (d.amount / max) * 100) : 3
                  const isToday = idx === week.length - 1
                  return (
                    <div key={d.date} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className="tnum text-[10px] font-bold text-ink-800 sm:text-[11px]">
                        {d.amount > 0 ? moneyShort(d.amount) : ''}
                      </span>
                      <div
                        className={
                          d.amount > 0
                            ? isToday
                              ? 'w-full max-w-12 rounded-t-lg bg-gradient-to-t from-ink-600 via-ink-500 to-teal-400 shadow-sm transition-all duration-300 group-hover:brightness-110'
                              : 'w-full max-w-12 rounded-t-lg bg-gradient-to-t from-ink-600 to-ink-400 transition-all duration-300 group-hover:from-ink-500 group-hover:to-teal-400'
                            : 'w-full max-w-12 rounded-t-md bg-slate-200/70'
                        }
                        style={{ height: `${h}%` }}
                        title={`${d.label}: ${money(d.amount)}`}
                      />
                      <span
                        className={
                          isToday
                            ? 'text-[11px] font-bold text-ink-800'
                            : 'text-[11px] font-medium text-slate-500'
                        }
                      >
                        {d.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHead title="Channel split" sub="Where this season's billing came from" />
          <CardBody>
            {s.bills === 0 ? (
              <Empty title="Nothing billed yet" sub="The three channels appear here once billing starts." />
            ) : (
              <>
                <BarList
                  rows={channels.map((c) => ({
                    label: BILL_SHORT[c.key],
                    value: c.amount,
                    tone: c.key === 'B2B' ? 'ink' : c.key === 'SHOWROOM' ? 'green' : 'gold',
                    meta: `${plural(c.count, 'bill')} · ${plural(c.pieces, 'pc', 'pcs')}`,
                  }))}
                  valueFormat={money}
                />
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[12.5px]">
                  <span className="font-medium text-slate-500">Season total</span>
                  <b className="tnum font-display text-[15px] font-bold text-ink-900">
                    {money(s.seasonSales)}
                  </b>
                </div>
              </>
            )}
          </CardBody>
        </Card>
      </div>

              {/* Alerts + open job work */}
              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHead
                    title="Re-order alerts"
                    sub="Sizes that will run out mid-season"
                    icon={<AlertTriangle className="size-[18px]" />}
                    actions={
                      <Link to="/stock" className={buttonClass('ghost', 'sm')}>
                        Open stock
                      </Link>
                    }
                  />
                  <Table minWidth={420}>
                    <thead>
                      <tr>
                        <Th>Item</Th>
                        <Th num>On hand</Th>
                        <Th>Level</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {low.length === 0 ? (
                        <EmptyRow colSpan={3}>Every size is above its re-order level.</EmptyRow>
                      ) : (
                        low.map((i) => (
                          <Tr key={i.id}>
                            <Td>
                              <p className="font-semibold text-ink-900">{i.name}</p>
                              <p className="text-[11.5px] text-slate-500">Size {i.size}</p>
                            </Td>
                            <Td num>
                              <span className={totalStock(i) === 0 ? 'font-bold text-rose-600' : 'font-semibold'}>
                                {totalStock(i)}
                              </span>
                              <span className="text-slate-400"> / {i.reorder}</span>
                            </Td>
                            <Td>
                              <Meter value={totalStock(i)} max={i.reorder * 2} />
                            </Td>
                          </Tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </Card>

                <Card>
                  <CardHead
                    title="Job work outstanding"
                    sub="Fabric lying with dyeing houses and tailoring units"
                    icon={<Factory className="size-[18px]" />}
                    actions={
                      <Link to="/jobwork" className={buttonClass('ghost', 'sm')}>
                        Manage
                      </Link>
                    }
                  />
                  <Table minWidth={460}>
                    <thead>
                      <tr>
                        <Th>Vendor</Th>
                        <Th>Fabric</Th>
                        <Th num>Qty out</Th>
                        <Th>Due</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {openJobs.length === 0 ? (
                        <EmptyRow colSpan={4}>No fabric is out with vendors.</EmptyRow>
                      ) : (
                        openJobs.map((j) => (
                          <Tr key={j.id}>
                            <Td>
                              <p className="font-semibold text-ink-900">{j.vendor}</p>
                              <Badge tone={j.type === 'Dyeing' ? 'maroon' : 'ink'} className="mt-1">
                                {j.type}
                              </Badge>
                            </Td>
                            <Td className="max-w-[12rem] text-slate-600">{fabricName(data, j.rmId)}</Td>
                            <Td num>{fmtQty(j.qtyOut)}</Td>
                            <Td className="whitespace-nowrap text-slate-600">{dateLong(j.due)}</Td>
                          </Tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </Card>
              </div>

              {s.pendingSync > 0 ? (
                <Notice tone="gold" icon={<CloudOff className="size-4" />}>
                  <b>{plural(s.pendingSync, 'bill')}</b> {s.pendingSync === 1 ? 'is' : 'are'} saved on this
                  device and not yet in the main system. Open{' '}
                  <Link to="/sync" className="font-semibold underline">
                    Offline Sync
                  </Link>{' '}
                  when you are back on internet, or carry them across as a sync file.
                </Notice>
              ) : (
                <Notice tone="ink" icon={<Store className="size-4" />}>
                  Running {plural(data.locations.length, 'location')} on this software — showroom, godown
                  and camp counters each bill from their own stock.
                </Notice>
              )}
            </div>
          )
          }
