import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, CloudOff, ExternalLink, ReceiptIndianRupee, Search } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { locName, schoolName } from '@/store/selectors'
import type { BillType } from '@/types'
import { BILL_SHORT, dateLong, money, plural, qty as fmtQty } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { Button, buttonClass } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Badge, BILL_TONE } from '@/components/ui/Badge'
import { Empty, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Tfoot, Th, Tr } from '@/components/ui/Table'
import { openInvoiceTab } from '@/lib/invoiceWindow'
import { sum } from '@/lib/utils'

export default function Invoices() {
  const { data } = useStore()
  const [search, setSearch] = useState('')
  const [type, setType] = useState<BillType | 'all'>('all')
  const [loc, setLoc] = useState('all')
  const [syncState, setSyncState] = useState<'all' | 'pending' | 'done'>('all')

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return data.invoices
      .filter((i) => (type === 'all' ? true : i.type === type))
      .filter((i) => (loc === 'all' ? true : i.locationId === loc))
      .filter((i) =>
        syncState === 'all' ? true : syncState === 'pending' ? !i.synced : i.synced,
      )
      .filter((i) =>
        q
          ? `${i.no} ${i.customer.name} ${i.customer.phone} ${i.customer.student}`
            .toLowerCase()
            .includes(q)
          : true,
      )
  }, [data.invoices, search, type, loc, syncState])

  const shown = sum(rows.map((r) => r.total))
  const pending = data.invoices.filter((i) => !i.synced).length

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat
          label="Invoices raised"
          value={String(data.invoices.length)}
          sub={`${money(sum(data.invoices.map((i) => i.total)))} billed in all`}
          icon={<ReceiptIndianRupee className="size-[17px]" />}
        />
        <Stat
          label="Showing"
          value={String(rows.length)}
          sub={`${money(shown)} in the current filter`}
        />
        <Stat
          label="Not yet synced"
          value={String(pending)}
          sub={pending > 0 ? 'Saved on this device only' : 'All bills are in the main system'}
          icon={<CloudOff className="size-[17px]" />}
          tone={pending > 0 ? 'amber' : 'grey'}
        />
      </div>

      <Card>
        <CardHead
          title="All invoices"
          sub="B2B school bills, showroom retail bills and camp bills together"
          actions={
            pending > 0 ? (
              <Link to="/sync" className={buttonClass('gold', 'sm')}>
                Sync {pending} bills
              </Link>
            ) : null
          }
        />

          <CardBody className="border-b border-slate-100 bg-slate-50/40">
            <div className="grid gap-3 lg:grid-cols-4">
              <TextField
                label="Search"
                placeholder="Bill no., parent, mobile…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                prefixIcon={<Search className="size-4" />}
              />
              <SelectField
                label="Channel"
                value={type}
                onChange={(e) => setType(e.target.value as BillType | 'all')}
              >
                <option value="all">All channels</option>
                <option value="B2B">B2B — school bulk</option>
                <option value="SHOWROOM">B2C — showroom</option>
                <option value="CAMP">B2C — school camp</option>
              </SelectField>
              <SelectField label="Counter" value={loc} onChange={(e) => setLoc(e.target.value)}>
                <option value="all">All locations</option>
                {data.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label="Sync status"
                value={syncState}
                onChange={(e) => setSyncState(e.target.value as 'all' | 'pending' | 'done')}
              >
                <option value="all">All</option>
                <option value="pending">Pending sync</option>
                <option value="done">Synced</option>
              </SelectField>
            </div>
          </CardBody>

          {data.invoices.length === 0 ? (
            <Empty
              title="No invoices yet"
              sub="Every bill raised at the showroom, at a camp or for a school in bulk will appear here."
              icon={<ReceiptIndianRupee className="size-6" />}
              action={
                <Link to="/billing" className={buttonClass('gold', 'md')}>
                  Raise first bill
                </Link>
              }
            />
          ) : (
            <Table minWidth={900}>
              <thead>
                <tr>
                  <Th>Bill no.</Th>
                  <Th>Date</Th>
                  <Th>Channel</Th>
                  <Th>Billed to</Th>
                  <Th>Counter</Th>
                  <Th num>Pcs</Th>
                  <Th num>Amount</Th>
                  <Th>Sync</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <EmptyRow colSpan={9}>No invoice matches these filters.</EmptyRow>
                ) : (
                  rows.map((inv) => (
                    <Tr key={inv.id}>
                      <Td className="whitespace-nowrap font-semibold text-ink-900">{inv.no}</Td>
                      <Td className="whitespace-nowrap text-slate-600">{dateLong(inv.date)}</Td>
                      <Td>
                        <Badge tone={BILL_TONE[inv.type]}>{BILL_SHORT[inv.type]}</Badge>
                      </Td>
                      <Td>
                        <p className="font-medium text-ink-900">
                          {inv.type === 'B2B'
                            ? schoolName(data, inv.schoolId)
                            : inv.customer.name || 'Walk-in'}
                        </p>
                        <p className="text-[11.5px] text-slate-500">
                          {inv.type === 'B2B'
                            ? `${inv.lines.length} lines · ${inv.payMode}`
                            : [inv.customer.phone, inv.customer.student].filter(Boolean).join(' · ') ||
                            inv.payMode}
                        </p>
                      </Td>
                      <Td className="text-slate-600">{locName(data, inv.locationId)}</Td>
                      <Td num>{sum(inv.lines.map((l) => l.qty))}</Td>
                      <Td num className="font-bold">
                        {money(inv.total)}
                      </Td>
                      <Td>
                        {inv.synced ? (
                          <Badge tone="green">
                            <CheckCircle2 className="size-3" />
                            Synced
                          </Badge>
                        ) : (
                          <Badge tone="amber">
                            <CloudOff className="size-3" />
                            Pending
                          </Badge>
                        )}
                      </Td>
                      <Td className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openInvoiceTab(inv.id)}>
                          <ExternalLink className="size-3.5" />
                          Open
                        </Button>
                      </Td>
                    </Tr>
                  ))
                )}
              </tbody>
              {rows.length > 0 ? (
                <Tfoot>
                  <tr>
                    <Td className="font-bold text-ink-900" colSpan={5}>
                      Showing {plural(rows.length, 'invoice')}
                    </Td>
                    <Td num className="font-bold text-ink-900">
                      {fmtQty(sum(rows.flatMap((r) => r.lines.map((l) => l.qty))))}
                    </Td>
                    <Td num className="font-bold text-ink-900">
                      {money(shown)}
                    </Td>
                    <Td colSpan={2} />
                  </tr>
                </Tfoot>
              ) : null}
            </Table>
          )}
      </Card>

    </div>
  )
}
