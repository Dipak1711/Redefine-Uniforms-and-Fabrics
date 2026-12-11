import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Building2,
  Database,
  Download,
  HardDrive,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import type { AppData, LocationKind } from '@/types'
import { Card, CardBody, CardHead } from '@/components/ui/Card'
import { Button, buttonClass } from '@/components/ui/Button'
import { TextArea, TextField } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { Notice } from '@/components/ui/Bits'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import { useToast } from '@/components/ui/Toast'
import { storageKB } from '@/store/storage'
import { downloadJSON, readJSONFile, todayISO } from '@/lib/utils'

const KIND_LABEL: Record<LocationKind, string> = {
  godown: 'Godown',
  showroom: 'Showroom',
  camp: 'School camp',
}

export default function SettingsPage() {
  const { data, actions } = useStore()
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement>(null)

  const [co, setCo] = useState(data.meta.company)
  const [gst, setGst] = useState(String(data.meta.gstRate))
  const [device, setDevice] = useState(data.meta.deviceName)
  const [confirm, setConfirm] = useState<null | 'bills' | 'reset'>(null)

  function saveCompany() {
    actions.setCompany(co)
    toast('Company details saved — they appear on every invoice.', 'ok')
  }

  function savePrefs() {
    const rate = Number(gst)
    if (Number.isNaN(rate) || rate < 0 || rate > 28) {
      toast('Enter a GST rate between 0 and 28.', 'err')
      return
    }
    if (!device.trim()) {
      toast('Give this device a name.', 'err')
      return
    }
    actions.setMeta({ gstRate: rate, deviceName: device.trim() })
    toast('Preferences saved.', 'ok')
  }

  function backup() {
    downloadJSON(`ruf-backup-${todayISO()}.json`, data)
    toast('Full backup downloaded.', 'ok')
  }

  async function restore(file: File | undefined) {
    if (!file) return
    try {
      const incoming = await readJSONFile<AppData>(file)
      const res = actions.restoreBackup(incoming)
      if (!res.ok) return toast(res.msg ?? 'Restore failed.', 'err')
      toast('Backup restored.', 'ok')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not read that file.', 'err')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function runConfirm() {
    if (confirm === 'bills') {
      actions.clearInvoices()
      toast('All bills cleared. Stock was left as it is.', 'ok')
    }
    if (confirm === 'reset') {
      actions.resetSample()
      toast('Sample data restored.', 'ok')
    }
    setConfirm(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <Notice tone="ink" icon={<HardDrive className="size-4" />}>
        This software keeps all data inside this browser on this device ({storageKB()} KB used). It
        needs no internet and no database server. Take a backup file before clearing the browser or
        moving to another machine.
      </Notice>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead
            title="Company details"
            sub="Printed on the header of every invoice"
            icon={<Building2 className="size-[18px]" />}
          />
          <CardBody className="flex flex-col gap-3.5">
            <TextField
              label="Business name"
              value={co.name}
              onChange={(e) => setCo({ ...co, name: e.target.value })}
            />
            <TextArea
              label="Address"
              value={co.address}
              onChange={(e) => setCo({ ...co, address: e.target.value })}
            />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <TextField
                label="GSTIN"
                value={co.gstin}
                onChange={(e) => setCo({ ...co, gstin: e.target.value })}
              />
              <TextField
                label="Phone"
                value={co.phone}
                onChange={(e) => setCo({ ...co, phone: e.target.value })}
              />
            </div>
            <TextField
              label="Email"
              type="email"
              value={co.email}
              onChange={(e) => setCo({ ...co, email: e.target.value })}
            />
            <Button onClick={saveCompany}>Save company details</Button>
          </CardBody>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHead title="Billing preferences" sub="Applied to new bills" />
            <CardBody className="flex flex-col gap-3.5">
              <TextField
                label="GST rate (%)"
                inputMode="numeric"
                hint="Uniforms are commonly 5%. Change it if your CA advises otherwise."
                value={gst}
                onChange={(e) => setGst(e.target.value)}
              />
              <TextField
                label="This device's name"
                hint="Shown on invoices and inside sync packets — e.g. Camp Tablet 1."
                value={device}
                onChange={(e) => setDevice(e.target.value)}
              />
              <Button onClick={savePrefs}>Save preferences</Button>
            </CardBody>
          </Card>

          <Card>
            <CardHead
              title="Billing locations"
              sub="Each location holds its own stock and bills from it"
              icon={<MapPin className="size-[18px]" />}
              actions={
                <Link to="/settings/locations/new" className={buttonClass('ghost', 'sm')}>
                  <Plus className="size-3.5" />
                  Add
                </Link>
              }
            />
            <Table minWidth={420}>
              <thead>
                <tr>
                  <Th>Location</Th>
                  <Th>Type</Th>
                  <Th>City</Th>
                </tr>
              </thead>
              <tbody>
                {data.locations.map((l) => (
                  <Tr key={l.id}>
                    <Td className="font-semibold text-ink-900">{l.name}</Td>
                    <Td>
                      <Badge tone={l.kind === 'camp' ? 'gold' : l.kind === 'godown' ? 'ink' : 'green'}>
                        {KIND_LABEL[l.kind]}
                      </Badge>
                    </Td>
                    <Td className="text-slate-600">{l.city}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </div>
      </div>

      <Card>
        <CardHead
          title="Data management"
          sub="Backup, restore and housekeeping"
          icon={<Database className="size-[18px]" />}
        />
        <CardBody className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Button variant="ghost" size="lg" onClick={backup}>
              <Download className="size-4" />
              Download backup
            </Button>
            <Button variant="ghost" size="lg" onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" />
              Restore backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => restore(e.target.files?.[0])}
            />
            <Button variant="danger" size="lg" onClick={() => setConfirm('bills')}>
              <Trash2 className="size-4" />
              Clear all bills
            </Button>
            <Button variant="danger" size="lg" onClick={() => setConfirm('reset')}>
              <RotateCcw className="size-4" />
              Reset sample data
            </Button>
          </div>

          {/* Confirmation happens right here on the page, never in a pop-up */}
          {confirm ? (
            <div className="anim-rise flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-px size-4 shrink-0 text-rose-600" />
                <div className="min-w-0 text-[12.5px] leading-relaxed text-rose-900">
                  <p className="text-[13.5px] font-semibold">
                    {confirm === 'bills' ? 'Clear all bills?' : 'Reset to sample data?'}
                  </p>
                  <p className="mt-1">
                    {confirm === 'bills' ? (
                      <>
                        All {data.invoices.length} invoices and their numbering will be removed from
                        this device. Stock, schools, fabric and job work stay as they are. Download a
                        backup first if you may need these bills.
                      </>
                    ) : (
                      <>
                        Everything on this device — bills, stock, schools, job work and settings —
                        goes back to the sample data the software ships with. This cannot be undone.
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2.5">
                <Button variant="ghost" size="sm" onClick={() => setConfirm(null)}>
                  Cancel
                </Button>
                <Button variant="danger" size="sm" onClick={runConfirm}>
                  {confirm === 'bills' ? 'Yes, clear bills' : 'Yes, reset everything'}
                </Button>
              </div>
            </div>
          ) : null}
        </CardBody>
      </Card>
    </div>
  )
}
