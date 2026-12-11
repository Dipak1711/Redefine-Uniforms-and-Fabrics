import { Link } from 'react-router-dom'
import { CalendarDays, GraduationCap, Layers, Phone, Plus, Users } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { locName, salesBySchool, schoolName } from '@/store/selectors'
import { BILL_SHORT, dateLong, money, qty as fmtQty } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { buttonClass } from '@/components/ui/Button'
import { Badge, BILL_TONE } from '@/components/ui/Badge'
import { Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Th, Tr } from '@/components/ui/Table'
import { sum } from '@/lib/utils'

export default function Schools() {
  const { data } = useStore()

  const perSchool = salesBySchool(data)
  const totalStudents = sum(data.schools.map((s) => s.students))
  const allocated = sum(data.allocations.map((a) => a.qty))

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat
          label="Schools tied up"
          value={String(data.schools.length)}
          sub={`${fmtQty(totalStudents)} students across all tie-ups`}
          icon={<GraduationCap className="size-[17px]" />}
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
          sub={`${sum(perSchool.map((p) => p.count))} invoices linked to a school`}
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
        <CardBody>
          <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {data.schools.map((s) => {
              const stat = perSchool.find((p) => p.id === s.id)
              const skus = data.items.filter((i) => i.schoolId === s.id).length
              return (
                <div
                  key={s.id}
                  className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-lift"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-ink-900">{s.name}</p>
                      <p className="text-[11.5px] text-slate-500">
                        {s.code} · {s.city}
                      </p>
                    </div>
                    <Badge tone={BILL_TONE[s.model]}>{BILL_SHORT[s.model]}</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-y border-slate-100 py-2.5">
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                        Students
                      </p>
                      <p className="tnum text-[15px] font-semibold text-ink-900">
                        {fmtQty(s.students)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                        Billed
                      </p>
                      <p className="tnum text-[15px] font-semibold text-ink-900">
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
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-slate-400" />
                        Camp days: {s.campDates}
                      </span>
                    ) : null}
                    <span className="flex items-center gap-1.5">
                      <Layers className="size-3.5 text-slate-400" />
                      {skus} size-wise items mapped
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </CardBody>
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
                  <Td className="text-slate-600">{locName(data, a.locationId)}</Td>
                  <Td num className="font-semibold">
                    {fmtQty(a.qty)}
                  </Td>
                  <Td className="max-w-[18rem] text-slate-600">{a.note || '—'}</Td>
                </Tr>
              ))
            )}
          </tbody>
        </Table>
      </Card>
    </div>
  )
}
