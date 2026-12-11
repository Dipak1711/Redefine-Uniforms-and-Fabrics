import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PackagePlus, Plus, Search, Truck } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { fabricName } from '@/store/selectors'
import { dateLong, money, plural, qty as fmtQty } from '@/lib/format'
import { Card, CardHead } from '@/components/ui/Card'
import { buttonClass } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { TextField } from '@/components/ui/Field'
import { Meter, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Tfoot, Th, Tr } from '@/components/ui/Table'
import { sum, todayISO } from '@/lib/utils'

export default function Purchase() {
  const { data } = useStore()
  const [search, setSearch] = useState('')

  const fabricValue = sum(data.fabrics.map((f) => f.stock * f.rate))
  const totalFabricQty = sum(data.fabrics.map((f) => f.stock))
  const monthSpend = sum(
    data.purchases
      .filter((p) => p.date.slice(0, 7) === todayISO().slice(0, 7))
      .map((p) => p.qty * p.rate),
  )

  const filteredPurchases = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return data.purchases
    return data.purchases.filter((p) =>
      `${p.supplier} ${fabricName(data, p.rmId)} ${p.bill}`.toLowerCase().includes(q),
    )
  }, [data, search])

  const purchaseTotalAmt = sum(filteredPurchases.map((p) => p.qty * p.rate))

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat
          label="Fabric stock value"
          value={money(fabricValue)}
          sub={`${plural(data.fabrics.length, 'fabric type')} in the godown`}
          icon={<PackagePlus className="size-[17px]" />}
          tone="ink"
        />
        <Stat
          label="Purchased this month"
          value={money(monthSpend)}
          sub={`${plural(data.purchases.length, 'purchase entry', 'purchase entries')} in all`}
          icon={<Truck className="size-[17px]" />}
          tone="gold"
        />
        <Stat
          label="Below re-order level"
          value={String(data.fabrics.filter((f) => f.stock <= f.reorder).length)}
          sub="Fabric types to buy before the season peak"
          tone="amber"
        />
      </div>

      <Card>
        <CardHead
          title="Fabric on hand"
          sub="Live godown balance — reduces when fabric goes out for dyeing or stitching"
          actions={
            <>
              <Link to="/purchase/fabric-new" className={buttonClass('ghost', 'sm')}>
                <Plus className="size-3.5" />
                New fabric type
              </Link>
              <Link to="/purchase/new" className={buttonClass('gold', 'sm')}>
                <Plus className="size-3.5" />
                Record purchase
              </Link>
            </>
          }
        />
        <Table minWidth={660}>
          <thead>
            <tr>
              <Th>Fabric</Th>
              <Th num>On hand</Th>
              <Th num>Rate</Th>
              <Th num>Value</Th>
              <Th>Re-order level</Th>
            </tr>
          </thead>
          <tbody>
            {data.fabrics.map((f) => (
              <Tr key={f.id}>
                <Td>
                  <p className="font-semibold text-ink-900">{f.name}</p>
                  <p className="text-[11.5px] text-slate-500">Measured in {f.unit}</p>
                </Td>
                <Td num>
                    <span className={f.stock <= f.reorder ? 'font-bold text-rose-600' : 'font-semibold text-ink-900'}>
                      {fmtQty(f.stock)}
                    </span>{' '}
                    <span className="text-slate-400">{f.unit}</span>
                </Td>
                <Td num>{money(f.rate)}</Td>
                  <Td num className="font-semibold text-ink-900">
                    {money(f.stock * f.rate)}
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <Meter value={f.stock} max={f.reorder * 2} />
                      <span className="tnum shrink-0 text-[11.5px] text-slate-500">
                        {fmtQty(f.reorder)}
                      </span>
                    </div>
                  </Td>
              </Tr>
            ))}
          </tbody>
          {data.fabrics.length > 0 ? (
            <Tfoot>
              <tr>
                <Td className="font-bold text-ink-900">
                  Total ({plural(data.fabrics.length, 'fabric')})
                </Td>
                <Td num className="font-bold text-ink-900">
                  {fmtQty(totalFabricQty)}
                </Td>
                <Td />
                <Td num className="font-bold text-ink-900">
                  {money(fabricValue)}
                </Td>
                <Td />
              </tr>
            </Tfoot>
          ) : null}
        </Table>
      </Card>

      <Card>
        <CardHead
          title="Purchase entries"
          sub="Raw fabric received into the main godown"
          actions={
            <TextField
              placeholder="Search supplier, fabric, bill…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              prefixIcon={<Search className="size-4" />}
              wrapClass="w-60 sm:w-64"
            />
          }
        />
        <Table minWidth={720}>
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Supplier</Th>
              <Th>Fabric</Th>
              <Th num>Qty</Th>
              <Th num>Rate</Th>
              <Th num>Amount</Th>
              <Th>Bill no.</Th>
            </tr>
          </thead>
          <tbody>
            {filteredPurchases.length === 0 ? (
              <EmptyRow colSpan={7}>
                {search.trim() ? 'No matching purchase entries.' : 'No purchases recorded yet.'}
              </EmptyRow>
            ) : (
                filteredPurchases.map((p) => (
                  <Tr key={p.id}>
                    <Td className="whitespace-nowrap text-slate-600">{dateLong(p.date)}</Td>
                    <Td className="font-semibold text-ink-900">{p.supplier}</Td>
                    <Td className="text-slate-600">{fabricName(data, p.rmId)}</Td>
                    <Td num>{fmtQty(p.qty)}</Td>
                    <Td num>{money(p.rate)}</Td>
                      <Td num className="font-semibold text-ink-900">
                        {money(p.qty * p.rate)}
                      </Td>
                      <Td>
                        {p.bill ? (
                          <Badge tone="grey">{p.bill}</Badge>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </Td>
                  </Tr>
                ))
              )}
          </tbody>
          {filteredPurchases.length > 0 ? (
            <Tfoot>
              <tr>
                <Td className="font-bold text-ink-900" colSpan={5}>
                  Showing {plural(filteredPurchases.length, 'entry', 'entries')}
                </Td>
                <Td num className="font-bold text-ink-900">
                  {money(purchaseTotalAmt)}
                </Td>
                <Td />
              </tr>
            </Tfoot>
          ) : null}
        </Table>
      </Card>
    </div>
  )
}
