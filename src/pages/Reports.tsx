import { BarChart3, Boxes, Download, IndianRupee, Package } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import {
  fabricStockValue,
  finishedStockValue,
  salesByLocation,
  salesBySchool,
  salesByType,
  stats,
  topItems,
} from '@/store/selectors'
import { BILL_SHORT, money, moneyShort, qty as fmtQty } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { BarList, Empty, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Th, Tr } from '@/components/ui/Table'
import { useToast } from '@/components/ui/Toast'
import { downloadJSON, sum, todayISO } from '@/lib/utils'

export default function Reports() {
  const { data } = useStore()
  const toast = useToast()
  const s = stats(data)
  const channels = salesByType(data)
  const locs = salesByLocation(data).filter((l) => l.count > 0)
  const schools = salesBySchool(data)
  const items = topItems(data, 10)

  function exportSales() {
    if (data.invoices.length === 0) {
      toast('No bills to export yet.', 'info')
      return
    }
    downloadJSON(`ruf-sales-${todayISO()}.json`, {
      generatedAt: new Date().toISOString(),
      company: data.meta.company.name,
      totals: { bills: s.bills, amount: s.seasonSales, pieces: s.piecesSold },
      byChannel: channels,
      byLocation: salesByLocation(data),
      bySchool: schools,
      invoices: data.invoices,
    })
    toast('Sales report exported as a JSON file.', 'ok')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat
          label="Season billing"
          value={moneyShort(s.seasonSales)}
          sub={`${s.bills} invoices · ${fmtQty(s.piecesSold)} pieces`}
          icon={<IndianRupee className="size-[17px]" />}
          tone="green"
        />
        <Stat
          label="Average bill"
          value={money(s.bills > 0 ? s.seasonSales / s.bills : 0)}
          sub="Across all three channels"
          icon={<BarChart3 className="size-[17px]" />}
        />
        <Stat
          label="Finished goods"
          value={moneyShort(finishedStockValue(data))}
          sub={`${fmtQty(s.finishedUnits)} pieces at cost`}
          icon={<Boxes className="size-[17px]" />}
          tone="gold"
        />
        <Stat
          label="Fabric in godown"
          value={moneyShort(fabricStockValue(data))}
          sub={`${fmtQty(s.fabricMtr)} mtr of fabric on hand`}
          icon={<Package className="size-[17px]" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead
            title="Billing by channel"
            sub="B2B school bulk vs showroom retail vs camp counters"
            actions={
              <Button variant="ghost" size="sm" onClick={exportSales}>
                <Download className="size-3.5" />
                Export
              </Button>
            }
          />
          <CardBody>
            {s.bills === 0 ? (
              <Empty title="No billing yet" sub="Channel performance appears once bills are raised." />
            ) : (
              <BarList
                rows={channels.map((c) => ({
                  label: BILL_SHORT[c.key],
                  value: c.amount,
                  meta: `${c.count} bills · ${fmtQty(c.pieces)} pcs · avg ${money(
                    c.count ? c.amount / c.count : 0,
                  )}`,
                }))}
                valueFormat={money}
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHead title="Billing by counter" sub="Showroom, godown and each school camp" />
          <CardBody>
            {locs.length === 0 ? (
              <Empty title="No billing yet" sub="Counter-wise figures appear once bills are raised." />
            ) : (
              <BarList
                rows={locs.map((l) => ({
                  label: l.name,
                  value: l.amount,
                  meta: `${l.count} bills`,
                }))}
                valueFormat={money}
              />
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHead title="School-wise summary" sub="Students covered against pieces actually billed" />
        <Table minWidth={760}>
          <thead>
            <tr>
              <Th>School</Th>
              <Th num>Students</Th>
              <Th num>Bills</Th>
              <Th num>Pieces</Th>
              <Th num>Billing</Th>
              <Th num>Per student</Th>
            </tr>
          </thead>
          <tbody>
            {schools.length === 0 ? (
              <EmptyRow colSpan={6}>No schools added yet.</EmptyRow>
            ) : (
              schools.map((r) => (
                <Tr key={r.id}>
                  <Td>
                    <p className="font-semibold text-ink-900">{r.name}</p>
                    <p className="text-[11.5px] text-slate-500">{r.code}</p>
                  </Td>
                  <Td num>{fmtQty(r.students)}</Td>
                  <Td num>{r.count}</Td>
                  <Td num>{fmtQty(r.pieces)}</Td>
                  <Td num className="font-semibold">
                    {money(r.amount)}
                  </Td>
                  <Td num className="text-slate-600">
                    {r.students > 0 ? money(r.amount / r.students) : '—'}
                  </Td>
                </Tr>
              ))
            )}
          </tbody>
        </Table>
      </Card>

      <Card>
        <CardHead title="Fastest moving items" sub="What to put back on the stitching line first" />
        <Table minWidth={620}>
          <thead>
            <tr>
              <Th>Item</Th>
              <Th>Size</Th>
              <Th num>Pieces sold</Th>
              <Th num>Billing</Th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <EmptyRow colSpan={4}>Nothing sold yet.</EmptyRow>
            ) : (
              items.map((i) => (
                <Tr key={i.id}>
                  <Td className="font-semibold text-ink-900">{i.name}</Td>
                  <Td className="text-slate-600">{i.size}</Td>
                  <Td num className="font-semibold">
                    {fmtQty(i.qty)}
                  </Td>
                  <Td num>{money(i.amount)}</Td>
                </Tr>
              ))
            )}
          </tbody>
        </Table>
      </Card>

      <Card>
        <CardHead title="Stock valuation" sub="What is lying where, at cost" />
        <Table minWidth={520}>
          <thead>
            <tr>
              <Th>Head</Th>
              <Th num>Quantity</Th>
              <Th num>Value at cost</Th>
            </tr>
          </thead>
          <tbody>
            <Tr>
              <Td className="font-semibold text-ink-900">Raw fabric (godown)</Td>
              <Td num>{fmtQty(sum(data.fabrics.map((f) => f.stock)))}</Td>
              <Td num className="font-semibold">
                {money(fabricStockValue(data))}
              </Td>
            </Tr>
            <Tr>
              <Td className="font-semibold text-ink-900">Finished uniforms (all locations)</Td>
              <Td num>{fmtQty(s.finishedUnits)}</Td>
              <Td num className="font-semibold">
                {money(finishedStockValue(data))}
              </Td>
            </Tr>
            <Tr className="bg-slate-50">
              <Td className="font-bold text-ink-900">Total</Td>
              <Td num />
              <Td num className="font-bold">
                {money(s.stockValue)}
              </Td>
            </Tr>
          </tbody>
        </Table>
      </Card>
    </div>
  )
}
