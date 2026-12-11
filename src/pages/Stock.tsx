import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, Boxes, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { schoolCode, stockAt, totalStock } from '@/store/selectors'
import { money, plural, qty as fmtQty } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { buttonClass } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { Meter, Segmented, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Tfoot, Th, Tr } from '@/components/ui/Table'
import { sum } from '@/lib/utils'

export default function Stock() {
  const { data } = useStore()

  const [tab, setTab] = useState<'finished' | 'fabric'>('finished')
  const [search, setSearch] = useState('')
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [lowOnly, setLowOnly] = useState(false)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return data.items
      .filter((i) => (schoolFilter === 'all' ? true : i.schoolId === schoolFilter))
      .filter((i) => (q ? `${i.name} ${i.size}`.toLowerCase().includes(q) : true))
      .filter((i) => (lowOnly ? totalStock(i) <= i.reorder : true))
  }, [data.items, schoolFilter, search, lowOnly])

  const finishedValue = sum(data.items.map((i) => totalStock(i) * i.cost))
  const fabricValue = sum(data.fabrics.map((f) => f.stock * f.rate))

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat
          label="Finished goods value"
          value={money(finishedValue)}
          sub={`${fmtQty(sum(data.items.map(totalStock)))} pieces at cost`}
          icon={<Boxes className="size-[17px]" />}
        />
        <Stat
          label="Fabric value"
          value={money(fabricValue)}
          sub="Raw fabric lying in the godown"
          tone="gold"
        />
        <Stat
          label="Uniform SKUs"
          value={String(data.items.length)}
          sub={`${data.schools.length} schools · size-wise`}
        />
        <Stat
          label="Need re-order"
          value={String(data.items.filter((i) => totalStock(i) <= i.reorder).length)}
          sub="Sizes at or below their level"
          tone="amber"
        />
      </div>

      <Card>
        <CardHead
          title="Stock register"
          sub="Each location bills from its own balance — transfers keep camp counters stocked"
          actions={
            <>
              <Segmented
                value={tab}
                onChange={setTab}
                options={[
                  { value: 'finished', label: 'Finished uniforms' },
                  { value: 'fabric', label: 'Fabric' },
                ]}
              />
              {tab === 'finished' ? (
                <Link to="/stock/new" className={buttonClass('ghost', 'sm')}>
                  <Plus className="size-3.5" />
                  New item
                </Link>
              ) : null}
            </>
          }
        />

        {tab === 'finished' ? (
          <>
              <CardBody className="border-b border-slate-100 bg-slate-50/40">
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                  <TextField
                    label="Search item"
                    placeholder="shirt, pant, pinafore…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    prefixIcon={<Search className="size-4" />}
                  />
                  <SelectField
                    label="School"
                    value={schoolFilter}
                    onChange={(e) => setSchoolFilter(e.target.value)}
                  >
                    <option value="all">All schools</option>
                    {data.schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </SelectField>
                    <label className="flex cursor-pointer items-end gap-2 pb-2.5 text-[13px] font-medium text-ink-800">
                      <input
                        type="checkbox"
                        checked={lowOnly}
                        onChange={(e) => setLowOnly(e.target.checked)}
                        className="size-4 accent-ink-600"
                      />
                      Low stock only
                    </label>
                </div>
              </CardBody>

              <Table minWidth={980}>
                <thead>
                  <tr>
                    <Th>Item</Th>
                    {data.locations.map((l) => (
                      <Th key={l.id} num>
                        {l.name.replace('Camp — ', '')}
                      </Th>
                    ))}
                    <Th num>Total</Th>
                    <Th num>Rate</Th>
                    <Th>Level</Th>
                    <Th />
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <EmptyRow colSpan={data.locations.length + 5}>
                      No items match these filters.
                    </EmptyRow>
                  ) : (
                    rows.map((i) => {
                      const tot = totalStock(i)
                      return (
                        <Tr key={i.id}>
                          <Td>
                            <p className="font-semibold text-ink-900">{i.name}</p>
                            <p className="text-[11.5px] text-slate-500">
                              Size {i.size} · {schoolCode(data, i.schoolId)} · HSN {i.hsn || '—'}
                            </p>
                          </Td>
                          {data.locations.map((l) => {
                            const n = stockAt(i, l.id)
                            return (
                                <Td key={l.id} num className={n === 0 ? 'text-slate-300' : 'font-medium'}>
                                  {n}
                                </Td>
                                )
                        })}
                                <Td num>
                                    <span
                                      className={
                                        tot <= i.reorder ? 'font-bold text-rose-600' : 'font-bold text-ink-900'
                                      }
                                    >
                                      {tot}
                                    </span>
                                </Td>
                                <Td num>{money(i.price)}</Td>
                                <Td>
                                  <Meter value={tot} max={i.reorder * 2} />
                                </Td>
                                <Td>
                                    <div className="flex justify-end gap-1.5">
                                      <Link
                                        to={`/stock/${i.id}/transfer`}
                                        title="Transfer between counters"
                                        aria-label={`Transfer ${i.name} size ${i.size}`}
                                        className="grid size-8 place-items-center rounded-lg border border-slate-200 text-ink-700 transition-colors hover:border-ink-200 hover:bg-ink-50"
                                      >
                                        <ArrowLeftRight className="size-3.5" />
                                      </Link>
                                      <Link
                                        to={`/stock/${i.id}/adjust`}
                                        title="Adjust stock"
                                        aria-label={`Adjust ${i.name} size ${i.size}`}
                                        className="grid size-8 place-items-center rounded-lg border border-slate-200 text-ink-700 transition-colors hover:border-ink-200 hover:bg-ink-50"
                                      >
                                        <SlidersHorizontal className="size-3.5" />
                                      </Link>
                                    </div>
                                </Td>
                              </Tr>
                            )
                          })
                )}
                        </tbody>
              {
                        rows.length > 0 ? (
                          <Tfoot>
                            <tr>
                              <Td className="font-bold text-ink-900">
                                Showing {plural(rows.length, 'SKU')}
                              </Td>
                              {data.locations.map((l) => (
                                <Td key={l.id} num className="font-bold text-ink-900">
                                  {fmtQty(sum(rows.map((r) => stockAt(r, l.id))))}
                                </Td>
                              ))}
                              <Td num className="font-bold text-ink-900">
                                {fmtQty(sum(rows.map(totalStock)))}
                              </Td>
                              <Td colSpan={3} />
                            </tr>
                          </Tfoot>
                        ) : null
                      }
            </Table>
            </>
            ) : (
            <Table minWidth={680}>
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
                    <Td className="font-semibold text-ink-900">{f.name}</Td>
                    <Td num>
                      <span className={f.stock <= f.reorder ? 'font-bold text-rose-600' : 'font-semibold'}>
                        {fmtQty(f.stock)}
                      </span>{' '}
                      <span className="text-slate-400">{f.unit}</span>
                    </Td>
                    <Td num>{money(f.rate)}</Td>
                    <Td num className="font-semibold">
                      {money(f.stock * f.rate)}
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <Meter value={f.stock} max={f.reorder * 2} />
                        {f.stock <= f.reorder ? <Badge tone="red">Buy</Badge> : null}
                      </div>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
        )}
          </Card>
    </div>
  )
}
