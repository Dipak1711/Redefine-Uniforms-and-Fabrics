import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, Boxes, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { schoolCode, stockAt, totalStock } from '@/store/selectors'
import { money, qty as fmtQty } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { buttonClass } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { Meter, Segmented, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Th, Tr } from '@/components/ui/Table'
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
            <CardBody className="border-b border-slate-100">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <div className="relative">
                  <TextField
                    label="Search item"
                    placeholder="shirt, pant, pinafore…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                  <Search className="pointer-events-none absolute left-3 top-[37px] size-4 text-slate-400" />
                </div>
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
                <label className="flex items-end gap-2 pb-3 text-[13px] text-ink-800">
                  <input
                    type="checkbox"
                    checked={lowOnly}
                    onChange={(e) => setLowOnly(e.target.checked)}
                    className="size-4 accent-ink-700"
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
                            <Td key={l.id} num className={n === 0 ? 'text-slate-300' : ''}>
                              {n}
                            </Td>
                          )
                        })}
                        <Td num>
                          <span className={tot <= i.reorder ? 'font-bold text-rose-600' : 'font-bold'}>
                            {tot}
                          </span>
                        </Td>
                        <Td num>{money(i.price)}</Td>
                        <Td>
                          <Meter value={tot} max={i.reorder * 2} />
                        </Td>
                        <Td>
                          <div className="flex justify-end gap-1">
                            <Link
                              to={`/stock/${i.id}/transfer`}
                              aria-label={`Transfer ${i.name} size ${i.size}`}
                              className="grid size-9 place-items-center rounded-lg border border-slate-200 text-ink-700 transition-colors hover:bg-slate-100"
                            >
                              <ArrowLeftRight className="size-4" />
                            </Link>
                            <Link
                              to={`/stock/${i.id}/adjust`}
                              aria-label={`Adjust ${i.name} size ${i.size}`}
                              className="grid size-9 place-items-center rounded-lg border border-slate-200 text-ink-700 transition-colors hover:bg-slate-100"
                            >
                              <SlidersHorizontal className="size-4" />
                            </Link>
                          </div>
                        </Td>
                      </Tr>
                    )
                  })
                )}
              </tbody>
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
