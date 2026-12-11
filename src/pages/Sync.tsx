import { useRef, useState } from 'react'
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  HardDrive,
  Laptop,
  RefreshCw,
  Upload,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { locName, unsyncedInvoices } from '@/store/selectors'
import type { SyncPacket } from '@/types'
import { BILL_SHORT, dateLong, dateTime, money, plural, timeAgo } from '@/lib/format'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge, BILL_TONE } from '@/components/ui/Badge'
import { Empty, Notice, Stat } from '@/components/ui/Bits'
import { EmptyRow, Table, Td, Th, Tr } from '@/components/ui/Table'
import { useToast } from '@/components/ui/Toast'
import { useOnline } from '@/lib/useOnline'
import { downloadJSON, readJSONFile, sum, todayISO } from '@/lib/utils'

const STEPS = [
  {
    n: 1,
    title: 'Bill offline at the camp',
    body: 'Every bill is written straight to this device. No internet, no server call, no waiting — 150–200 parents can be billed one after another.',
  },
  {
    n: 2,
    title: 'Export a sync packet',
    body: 'At the end of the camp day, export the pending bills as a single file. It carries the invoices and the stock that moved.',
  },
  {
    n: 3,
    title: 'Import at the main office',
    body: 'Open this screen on the office machine and import the file. Bills already present are skipped, so importing twice is safe.',
  },
  {
    n: 4,
    title: 'Stock and reports line up',
    body: 'Imported bills reduce that counter’s stock and appear in every report, exactly as if they had been billed online.',
  },
]

export default function Sync() {
  const { data, actions } = useStore()
  const toast = useToast()
  const online = useOnline()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmMark, setConfirmMark] = useState(false)

  const pending = unsyncedInvoices(data)
  const pendingValue = sum(pending.map((i) => i.total))

  function exportPacket() {
    if (pending.length === 0) {
      toast('Nothing pending — every bill is already synced.', 'info')
      return
    }
    const packet: SyncPacket = {
      format: 'RUF-SYNC-PACKET',
      version: 1,
      device: data.meta.deviceName,
      createdAt: new Date().toISOString(),
      invoices: pending,
    }
    const safeDevice = data.meta.deviceName.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
    downloadJSON(`ruf-sync-${safeDevice}-${todayISO()}.json`, packet)
    toast(`${pending.length} bills exported. Carry the file to the main system.`, 'ok')
  }

  async function onPickFile(file: File | undefined) {
    if (!file) return
    try {
      const packet = await readJSONFile<SyncPacket>(file)
      const res = actions.importPacket(packet)
      if (!res.ok) {
        toast(res.msg ?? 'Import failed.', 'err')
        return
      }
      toast(
        `${res.added} bills imported${res.dup > 0 ? `, ${res.dup} already present` : ''}.`,
        'ok',
      )
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not read that file.', 'err')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function markSynced() {
    const n = actions.markAllSynced()
    setConfirmMark(false)
    toast(n > 0 ? `${n} bills marked as synced.` : 'Nothing was pending.', 'ok')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat
          label="Connection"
          value={online ? 'Online' : 'Offline'}
          sub={online ? 'This device can reach the internet' : 'Billing continues as normal'}
          icon={online ? <Cloud className="size-[17px]" /> : <CloudOff className="size-[17px]" />}
          tone={online ? 'green' : 'amber'}
        />
        <Stat
          label="This device"
          value={data.meta.deviceName}
          sub="Rename it in Settings so packets are identifiable"
          icon={<Laptop className="size-[17px]" />}
        />
        <Stat
          label="Waiting to sync"
          value={String(pending.length)}
          sub={`${money(pendingValue)} of billing held on this device`}
          icon={<RefreshCw className="size-[17px]" />}
          tone={pending.length > 0 ? 'amber' : 'grey'}
        />
        <Stat
          label="Last sync"
          value={timeAgo(data.meta.lastSync)}
          sub={dateTime(data.meta.lastSync)}
          icon={<CheckCircle2 className="size-[17px]" />}
          tone="ink"
        />
      </div>

      <Notice tone={pending.length > 0 ? 'gold' : 'green'} icon={<HardDrive className="size-4" />}>
        {pending.length > 0 ? (
          <>
            <b>{plural(pending.length, 'bill')}</b> {pending.length === 1 ? 'is' : 'are'} saved on
            this device and not in the main system yet. Export {pending.length === 1 ? 'it' : 'them'}{' '}
            as a sync packet, or mark {pending.length === 1 ? 'it' : 'them'} synced once the office
            confirms.
          </>
        ) : (
          <>Everything on this device is accounted for in the main system.</>
        )}
      </Notice>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card>
          <CardHead
            title="Move data between devices"
            sub="Works with zero internet — the packet is a plain file you can copy over pen drive, WhatsApp or email"
          />
          <CardBody className="flex flex-col gap-3">
            <Button variant="gold" size="lg" block onClick={exportPacket}>
              <Download className="size-4" />
              Export {pending.length > 0 ? `${pending.length} pending bills` : 'sync packet'}
            </Button>

            <Button variant="ghost" size="lg" block onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" />
              Import packet from a camp device
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => onPickFile(e.target.files?.[0])}
            />

            {confirmMark ? (
              <div className="anim-rise flex flex-col gap-3 rounded-xl border border-gold-200 bg-gold-50 p-3.5">
                <p className="text-[12.5px] leading-relaxed text-gold-800">
                  <b>Mark {pending.length} bills as synced?</b> Do this only once the main system
                  has them — {money(pendingValue)} will be flagged as synced. The bills themselves
                  stay on this device.
                </p>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setConfirmMark(false)}>
                    Cancel
                  </Button>
                  <Button variant="gold" size="sm" onClick={markSynced}>
                    Yes, mark synced
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="subtle"
                size="lg"
                block
                disabled={pending.length === 0}
                onClick={() => setConfirmMark(true)}
              >
                <CheckCircle2 className="size-4" />
                Mark all as synced
              </Button>
            )}

            <p className="text-[11.5px] leading-relaxed text-slate-500">
              Importing the same packet twice is safe — bills already present are skipped, so stock
              is never deducted twice.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHead title="How camp billing reaches the main system" />
          <CardBody>
            <ol className="flex flex-col gap-3.5">
              {STEPS.map((s) => (
                <li key={s.n} className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink-800 text-[12px] font-bold text-white">
                    {s.n}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink-900">{s.title}</p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-600">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHead
          title="Bills waiting to sync"
          sub="Raised on this device, not yet in the main system"
        />
        {pending.length === 0 ? (
          <Empty
            title="Nothing pending"
            sub="Bills raised while offline will queue up here until you export or sync them."
            icon={<CheckCircle2 className="size-6" />}
          />
        ) : (
          <Table minWidth={760}>
            <thead>
              <tr>
                <Th>Bill no.</Th>
                <Th>Date</Th>
                <Th>Channel</Th>
                <Th>Counter</Th>
                <Th>Billed to</Th>
                <Th num>Amount</Th>
              </tr>
            </thead>
            <tbody>
              {pending.length === 0 ? (
                <EmptyRow colSpan={6}>Nothing pending.</EmptyRow>
              ) : (
                pending.map((inv) => (
                  <Tr key={inv.id}>
                    <Td className="whitespace-nowrap font-semibold text-ink-900">{inv.no}</Td>
                    <Td className="whitespace-nowrap text-slate-600">{dateLong(inv.date)}</Td>
                    <Td>
                      <Badge tone={BILL_TONE[inv.type]}>{BILL_SHORT[inv.type]}</Badge>
                    </Td>
                    <Td className="text-slate-600">{locName(data, inv.locationId)}</Td>
                    <Td className="text-slate-600">{inv.customer.name || '—'}</Td>
                    <Td num className="font-bold">
                      {money(inv.total)}
                    </Td>
                  </Tr>
                ))
              )}
            </tbody>
          </Table>
        )}
      </Card>

    </div>
  )
}
