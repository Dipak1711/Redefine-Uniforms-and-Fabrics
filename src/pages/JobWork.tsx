import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Factory, PackageCheck, Palette, Send } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { fabricName } from '@/store/selectors'
import type { JobWork } from '@/types'
import { dateLong, plural, qty as fmtQty } from '@/lib/format'
import { Card, CardHead } from '@/components/ui/Card'
import { buttonClass } from '@/components/ui/Button'
import { Badge, type Tone } from '@/components/ui/Badge'
import { Segmented, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Th, Tr } from '@/components/ui/Table'
import { sum } from '@/lib/utils'

const STATUS_TONE: Record<JobWork['status'], Tone> = {
  OUT: 'amber',
  PARTIAL: 'ink',
  CLOSED: 'green',
}
const STATUS_LABEL: Record<JobWork['status'], string> = {
  OUT: 'With vendor',
  PARTIAL: 'Part received',
  CLOSED: 'Closed',
}

export default function JobWorkPage() {
  const { data } = useStore()
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all')

  const open = data.jobwork.filter((j) => j.status !== 'CLOSED')
  const qtyOutstanding = sum(open.map((j) => j.qtyOut))
  const receivedPieces = sum(data.jobwork.flatMap((j) => j.returns.map((r) => r.qty)))

  const rows = useMemo(() => {
    if (filter === 'open') return data.jobwork.filter((j) => j.status !== 'CLOSED')
    if (filter === 'closed') return data.jobwork.filter((j) => j.status === 'CLOSED')
    return data.jobwork
  }, [data.jobwork, filter])

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat
          label="Open job work"
          value={String(open.length)}
          sub={`${plural(open.length, 'order')} still with dyeing houses / tailors`}
          icon={<Factory className="size-[17px]" />}
          tone="amber"
        />
        <Stat
          label="Fabric lying outside"
          value={fmtQty(qtyOutstanding)}
          sub="Quantity dispatched and not yet closed"
          icon={<Send className="size-[17px]" />}
          tone="ink"
        />
        <Stat
          label="Pieces received back"
          value={fmtQty(receivedPieces)}
          sub="Stitched uniforms logged into the godown"
          icon={<PackageCheck className="size-[17px]" />}
          tone="green"
        />
      </div>

      <Card>
        <CardHead
          title="Job work register"
          sub="Fabric out for dyeing or stitching, and finished pieces received back"
          icon={<Palette className="size-[18px]" />}
          actions={
            <>
              <Segmented
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'open', label: 'Open' },
                  { value: 'closed', label: 'Closed' },
                ]}
              />
              <Link to="/jobwork/new" className={buttonClass('gold', 'sm')}>
                <Send className="size-3.5" />
                Send fabric out
              </Link>
            </>
          }
        />
        <Table minWidth={880}>
          <thead>
            <tr>
              <Th>Vendor / process</Th>
              <Th>Fabric</Th>
              <Th num>Qty out</Th>
              <Th>Sent</Th>
              <Th>Due</Th>
              <Th num>Received</Th>
              <Th>Status</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <EmptyRow colSpan={8}>
                {filter === 'all'
                  ? 'Nothing has been sent out yet.'
                  : `No ${filter} job work orders.`}
              </EmptyRow>
            ) : (
                rows.map((j) => {
                  const got = sum(j.returns.map((r) => r.qty))
                  return (
                    <Tr key={j.id}>
                      <Td>
                        <p className="font-semibold text-ink-900">{j.vendor}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge tone={j.type === 'Dyeing' ? 'maroon' : 'ink'}>{j.type}</Badge>
                          {j.notes ? (
                            <span className="text-[11.5px] text-slate-500">{j.notes}</span>
                          ) : null}
                        </div>
                      </Td>
                      <Td className="max-w-[13rem] text-slate-600">{fabricName(data, j.rmId)}</Td>
                      <Td num className="font-medium text-ink-900">
                        {fmtQty(j.qtyOut)}
                      </Td>
                      <Td className="whitespace-nowrap text-slate-600">{dateLong(j.dateOut)}</Td>
                      <Td className="whitespace-nowrap text-slate-600">{dateLong(j.due)}</Td>
                      <Td num className={got > 0 ? 'font-semibold text-emerald-700' : 'text-slate-400'}>
                        {got > 0 ? fmtQty(got) : '—'}
                      </Td>
                      <Td>
                        <Badge tone={STATUS_TONE[j.status]}>{STATUS_LABEL[j.status]}</Badge>
                      </Td>
                      <Td className="text-right">
                        {j.status !== 'CLOSED' ? (
                          <Link to={`/jobwork/${j.id}/receive`} className={buttonClass('ghost', 'sm')}>
                            Receive
                          </Link>
                        ) : null}
                      </Td>
                    </Tr>
                  )
                })
            )}
          </tbody>
        </Table>
      </Card>
    </div>
  )
}
