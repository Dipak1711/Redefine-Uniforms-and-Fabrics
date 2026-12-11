import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  GraduationCap,
  Layers,
  LayoutGrid,
  Phone,
  Plus,
  Search,
  Table2,
  Users,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { locName, salesBySchool, schoolName } from '@/store/selectors'
import type { SchoolModel } from '@/types'
import { BILL_SHORT, dateLong, money, plural, qty as fmtQty } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { buttonClass } from '@/components/ui/Button'
import { Badge, BILL_TONE } from '@/components/ui/Badge'
import { TextField } from '@/components/ui/Field'
import { Empty, Segmented, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Tfoot, Th, Tr } from '@/components/ui/Table'
import { cn, sum } from '@/lib/utils'

export default function Schools() {
  const { data } = useStore()
  const [search, setSearch] = useState('')
  const [modelFilter, setModelFilter] = useState<'all' | SchoolModel>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>(() => {
    try {
      return localStorage.getItem('ruf-schools-view') === 'table' ? 'table' : 'grid'
    } catch {
      return 'grid'
    }
  })

  function changeView(next: 'grid' | 'table') {
    setViewMode(next)
    try {
      localStorage.setItem('ruf-schools-view', next)
    } catch {
      // ignore storage errors
    }
  }

  const perSchool = salesBySchool(data)
  const totalStudents = sum(data.schools.map((s) => s.students))
  const allocated = sum(data.allocations.map((a) => a.qty))

  const filteredSchools = useMemo(() => {
    const q = search.trim().toLowerCase()
    return data.schools
      .filter((s) => (modelFilter === 'all' ? true : s.model === modelFilter))
      .filter((s) =>
        q ? `${s.name} ${s.code} ${s.city} ${s.contact}`.toLowerCase().includes(q) : true,
      )
  }, [data.schools, modelFilter, search])

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat
          label="Schools tied up"
          value={String(data.schools.length)}
          sub={`${fmtQty(totalStudents)} students across all tie-ups`}
          icon={<GraduationCap className="size-[17px]" />}
          tone="ink"
        />
        <Stat
          label="Pieces allocated"
          value={fmtQty(allocated)}
          sub="Set aside school-wise for distribution"
          icon={<Layers className="size-[17px]" />}
          tone="gold"
        />
        <Stat
          label="Billed to schools & parents"
          value={money(sum(perSchool.map((p) => p.amount)))}
          sub={`${plural(sum(perSchool.map((p) => p.count)), 'invoice')} linked to a school`}
          tone="green"
        />
      </div>

      <Card>
        <CardHead
          title="School tie-ups"
          sub="Each school says how it wants distribution done — that decides the billing model"
          actions={
            <Link to="/schools/new" className={buttonClass('gold', 'sm')}>
              <Plus className="size-3.5" />
              Add school
            </Link>
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/40 px-4 py-3 sm:px-5">
          <TextField
            placeholder="Search school, code, city…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            prefixIcon={<Search className="size-4" />}
            wrapClass="w-full sm:w-72"
          />
          <div className="flex flex-wrap items-center gap-2.5 max-sm:w-full max-sm:justify-between">
            <Segmented
              value={modelFilter}
              onChange={setModelFilter}
              options={[
                { value: 'all', label: 'All' },
                { value: 'B2B', label: 'B2B Bulk' },
                { value: 'SHOWROOM', label: 'Showroom' },
                { value: 'CAMP', label: 'Camp' },
              ]}
              className="max-sm:flex-1"
            />
            <div
              role="group"
              aria-label="View format"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
            >
              <button
                type="button"
                onClick={() => changeView('grid')}
                aria-label="Card grid view"
                aria-pressed={viewMode === 'grid'}
                title="Card view"
                className={cn(
                  'grid size-9 place-items-center rounded-lg transition-all duration-150',
                  viewMode === 'grid'
                    ? 'bg-white text-ink-900 shadow-card'
                    : 'text-slate-500 hover:text-ink-800',
                )}
              >
                <LayoutGrid className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => changeView('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                title="Table view"
                className={cn(
                  'grid size-9 place-items-center rounded-lg transition-all duration-150',
                  viewMode === 'table'
                    ? 'bg-white text-ink-900 shadow-card'
                    : 'text-slate-500 hover:text-ink-800',
                )}
              >
                <Table2 className="size-4" />
              </button>
            </div>
          </div>
        </div>
        {filteredSchools.length === 0 ? (
          <CardBody>
            <Empty
              title="No matching schools"
              sub="Clear the search or switch model filter to see all school tie-ups."
              icon={<GraduationCap className="size-6" />}
            />
          </CardBody>
        ) : viewMode === 'table' ? (
          <Table minWidth={820}>
            <thead>
              <tr>
                <Th>School</Th>
                <Th>Model</Th>
                <Th>Contact</Th>
                <Th>Camp days</Th>
                <Th num>Items</Th>
                <Th num>Students</Th>
                <Th num>Billed</Th>
              </tr>
            </thead>
            <tbody>
              {filteredSchools.map((s) => {
                const stat = perSchool.find((p) => p.id === s.id)
                const skus = data.items.filter((i) => i.schoolId === s.id).length
                return (
                  <Tr key={s.id}>
                    <Td>
                      <p className="font-semibold text-ink-900">{s.name}</p>
                      <p className="text-[11.5px] text-slate-500">
                        <span className="font-semibold text-ink-600">{s.code}</span> · {s.city}
                      </p>
                    </Td>
                    <Td>
                      <Badge tone={BILL_TONE[s.model]}>{BILL_SHORT[s.model]}</Badge>
                    </Td>
                    <Td>
                      <p className="font-medium text-ink-900">{s.contact || '—'}</p>
                      {s.phone ? <p className="text-[11.5px] text-slate-500">{s.phone}</p> : null}
                    </Td>
                    <Td className="text-slate-600">
                      {s.campDates ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-gold-700">
                          <CalendarDays className="size-3.5 text-gold-500" />
                          {s.campDates}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </Td>
                    <Td num className={skus === 0 ? 'text-slate-400' : 'font-medium'}>
                      {skus}
                    </Td>
                    <Td num className="font-medium text-ink-900">
                      {fmtQty(s.students)}
                    </Td>
                    <Td num className="font-bold text-ink-900">
                      {money(stat?.amount ?? 0)}
                    </Td>
                  </Tr>
                )
              })}
            </tbody>
            <Tfoot>
              <tr>
                <Td className="font-bold text-ink-900" colSpan={4}>
                  Total ({plural(filteredSchools.length, 'school')})
                </Td>
                <Td num className="font-bold text-ink-900">
                  {fmtQty(
                    sum(
                      filteredSchools.map(
                        (s) => data.items.filter((i) => i.schoolId === s.id).length,
                      ),
                    ),
                  )}
                </Td>
                <Td num className="font-bold text-ink-900">
                  {fmtQty(sum(filteredSchools.map((s) => s.students)))}
                </Td>
                <Td num className="font-bold text-ink-900">
                  {money(
                    sum(
                      filteredSchools.map(
                        (s) => perSchool.find((p) => p.id === s.id)?.amount ?? 0,
                      ),
                    ),
                  )}
                </Td>
              </tr>
            </Tfoot>
          </Table>
        ) : (
          <CardBody>
            <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
              {filteredSchools.map((s) => {
                const stat = perSchool.find((p) => p.id === s.id)
                const skus = data.items.filter((i) => i.schoolId === s.id).length
                const stripe =
                  s.model === 'B2B'
                    ? 'border-t-[3px] border-t-ink-500'
                    : s.model === 'SHOWROOM'
                      ? 'border-t-[3px] border-t-emerald-500'
                      : 'border-t-[3px] border-t-gold-400'
                return (
                  <div
                    key={s.id}
                    className={`flex flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-lift ${stripe}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-ink-900">{s.name}</p>
                        <p className="text-[11.5px] text-slate-500">
                          <span className="font-semibold text-ink-600">{s.code}</span> · {s.city}
                        </p>
                      </div>
                      <Badge tone={BILL_TONE[s.model]}>{BILL_SHORT[s.model]}</Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50/80 px-3 py-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Students
                        </p>
                        <p className="tnum text-[15px] font-bold text-ink-900">
                          {fmtQty(s.students)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Billed
                        </p>
                        <p className="tnum text-[15px] font-bold text-ink-900">
                          {money(stat?.amount ?? 0)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 text-[12px] text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <Users className="size-3.5 text-slate-400" />
                        {s.contact || '—'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Phone className="size-3.5 text-slate-400" />
                        {s.phone || '—'}
                      </span>
                      {s.campDates ? (
                        <span className="flex items-center gap-1.5 font-medium text-gold-700">
                          <CalendarDays className="size-3.5 text-gold-500" />
                          Camp days: {s.campDates}
                        </span>
                      ) : null}
                      <span className="flex items-center gap-1.5">
                        <Layers className="size-3.5 text-slate-400" />
                        {plural(skus, 'size-wise item')} mapped
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardBody>
        )}
      </Card>

      <Card>
        <CardHead
          title="Stock allocation"
          sub="Pieces reserved for a school and the counter they will be sold from"
          actions={
            <Link to="/schools/allocate" className={buttonClass('ghost', 'sm')}>
              <Plus className="size-3.5" />
              Allocate stock
            </Link>
          }
        />
        <Table minWidth={720}>
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>School</Th>
              <Th>Counter</Th>
              <Th num>Pieces</Th>
              <Th>Covers</Th>
            </tr>
          </thead>
          <tbody>
            {data.allocations.length === 0 ? (
              <EmptyRow colSpan={5}>No allocation recorded yet.</EmptyRow>
            ) : (
              data.allocations.map((a) => (
                <Tr key={a.id}>
                  <Td className="whitespace-nowrap text-slate-600">{dateLong(a.date)}</Td>
                  <Td className="font-semibold text-ink-900">{schoolName(data, a.schoolId)}</Td>
                  <Td>
                    <Badge tone="ink">{locName(data, a.locationId)}</Badge>
                  </Td>
                  <Td num className="font-bold text-ink-900">
                    {fmtQty(a.qty)}
                  </Td>
                  <Td className="max-w-[18rem] text-slate-600">{a.note || '—'}</Td>
                </Tr>
              ))
            )}
          </tbody>
          {data.allocations.length > 0 ? (
            <Tfoot>
              <tr>
                <Td className="font-bold text-ink-900" colSpan={3}>
                  Total allocated ({plural(data.allocations.length, 'entry', 'entries')})
                </Td>
                <Td num className="font-bold text-ink-900">
                  {fmtQty(allocated)}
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
