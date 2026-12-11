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
import { BILL_SHORT, money, moneyShort, qty as fmtQty, dateLong } from '@/lib/format'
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
      sub: `${data.fabrics.length} fabric types`,
      icon: Truck,
      to: '/purchase',
    },
    {
      n: 2,
      label: 'Out for dyeing / stitching',
      value: String(s.openJobWork),
      sub: 'open job work orders',
      icon: Factory,
      to: '/jobwork',
    },
    {
      n: 3,
      label: 'Finished uniforms',
      value: fmtQty(s.finishedUnits),
      sub: 'pieces across all locations',
      icon: Boxes,
      to: '/stock',
    },
    {
      n: 4,
      label: 'Allocated school-wise',
      value: fmtQty(allocated),
      sub: `${data.schools.length} schools tied up`,
      icon: Layers,
      to: '/schools',
    },
    {
      n: 5,
      label: 'Billed & distributed',
      value: fmtQty(s.piecesSold),
      sub: `${s.bills} invoices raised`,
      icon: ReceiptIndianRupee,
      to: '/invoices',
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
          sub={`${s.todayBills} bills today · ${money(s.seasonSales)} this season`}
          icon={<ReceiptIndianRupee className="size-[17px]" />}
          tone="green"
        />
        <Stat
          label="Finished pieces"
          value={fmtQty(s.finishedUnits)}
          sub={`${s.lowStock} SKUs at or below re-order level`}
          icon={<Boxes className="size-[17px]" />}
          tone="gold"
        />
        <Stat
          label="Waiting to sync"
          value={String(s.pendingSync)}
          sub={s.pendingSync > 0 ? 'Bills saved offline on this device' : 'Everything is pushed through'}
          icon={<CloudOff className="size-[17px]" />}
          tone={s.pendingSync > 0 ? 'amber' : 'grey'}
        />
      </div>

      {/* Pipeline */}
      <Card>
        <CardHead
          title="Production & distribution flow"
          sub="Fabric purchase → dyeing / stitching → godown → school allocation → billing"
          icon={<Scissors className="size-[18px]" />}
        />
        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
          {pipeline.map((p) => (
            <Link
              key={p.n}
              to={p.to}
              className="group relative flex flex-col gap-1 p-4 transition-colors hover:bg-slate-50"
            >
              <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-gold-50 text-[10.5px] font-bold text-gold-700">
                {p.n}
              </span>
              <p.icon className="size-[18px] text-ink-500" />
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                {p.label}
              </p>
              <p className="tnum font-display text-[21px] font-semibold text-ink-900">{p.value}</p>
              <p className="text-[11.5px] text-slate-500">{p.sub}</p>
              <ArrowRight className="mt-1 size-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-500" />
            </Link>
          ))}
        </div>
      </Card>

      {/* Billing trend + channel split */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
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
              <div className="flex h-[210px] items-end gap-1.5 sm:gap-2.5">
                {week.map((d) => {
                  const max = Math.max(1, ...week.map((x) => x.amount))
                  const h = Math.max(3, (d.amount / max) * 100)
                  return (
                    <div key={d.date} className="flex flex-1 flex-col items-center gap-2">
                      <span className="tnum text-[9.5px] font-semibold text-ink-800 sm:text-[11px]">
                        {d.amount > 0 ? moneyShort(d.amount) : ''}
                      </span>
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-ink-700 to-ink-500 transition-all duration-500"
                        style={{ height: `${h}%` }}
                        title={`${d.label}: ${money(d.amount)}`}
                      />
                      <span className="text-[11px] text-slate-500">{d.label}</span>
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
                    meta: `${c.count} bills · ${fmtQty(c.pieces)} pcs`,
                  }))}
                  valueFormat={money}
                />
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[12.5px]">
                  <span className="text-slate-500">Season total</span>
                  <b className="tnum font-semibold text-ink-900">{money(s.seasonSales)}</b>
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
          <b>{s.pendingSync} bills</b> are saved on this device and not yet in the main system. Open{' '}
          <Link to="/sync" className="font-semibold underline">
            Offline Sync
          </Link>{' '}
          when you are back on internet, or carry them across as a sync file.
        </Notice>
      ) : (
        <Notice tone="ink" icon={<Store className="size-4" />}>
          Running {data.locations.length} locations on this software — showroom, godown and camp
          counters each bill from their own stock.
        </Notice>
      )}
    </div>
  )
}
