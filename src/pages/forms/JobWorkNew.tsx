import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import type { JobWorkType } from '@/types'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'
import { qty as fmtQty } from '@/lib/format'
import { todayISO } from '@/lib/utils'

export default function JobWorkNew() {
  const { data, actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    type: 'Stitching' as JobWorkType,
    vendor: '',
    rmId: data.fabrics[0]?.id ?? '',
    qtyOut: '',
    dateOut: todayISO(),
    due: '',
    notes: '',
  })

  function submit() {
    const q = Number(form.qtyOut)
    if (!form.vendor.trim()) return toast('Enter the vendor name.', 'err')
    if (!q || q <= 0) return toast('Enter the quantity sent out.', 'err')

    const res = actions.dispatchJobWork({
      type: form.type,
      vendor: form.vendor.trim(),
      rmId: form.rmId,
      qtyOut: q,
      dateOut: form.dateOut,
      due: form.due || form.dateOut,
      notes: form.notes.trim(),
    })
    if (!res.ok) return toast(res.msg ?? 'Could not dispatch.', 'err')

    toast(`${fmtQty(q)} sent to ${form.vendor.trim()}.`, 'ok')
    navigate('/jobwork')
  }

  return (
    <FormPage
      backTo="/jobwork"
      backLabel="Back to job work register"
      title="Send fabric for job work"
      sub="Quantity leaves the godown the moment you dispatch"
      icon={<Send className="size-[18px]" />}
      onSubmit={submit}
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/jobwork')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Dispatch
              </Button>
            </>
      }
    >
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                <SelectField
                  label="Process"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as JobWorkType })}
                >
                  <option value="Dyeing">Dyeing</option>
                  <option value="Stitching">Stitching (job work)</option>
                </SelectField>
                <TextField
                  label="Vendor"
                  required
                  placeholder="e.g. Shakti Processors"
                  value={form.vendor}
                  onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                  autoFocus
                />
                <SelectField
                  label="Fabric from godown"
                  required
                  value={form.rmId}
                  onChange={(e) => setForm({ ...form, rmId: e.target.value })}
                >
                  {data.fabrics.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} — {fmtQty(f.stock)} {f.unit} available
                    </option>
                  ))}
                </SelectField>
                <TextField
                  label="Quantity out"
                  required
                  inputMode="numeric"
                  placeholder="e.g. 900"
                  value={form.qtyOut}
                  onChange={(e) => setForm({ ...form, qtyOut: e.target.value })}
                />
                <TextField
                  label="Dispatch date"
                  type="date"
                  value={form.dateOut}
                  onChange={(e) => setForm({ ...form, dateOut: e.target.value })}
                />
                <TextField
                  label="Expected return"
                  type="date"
                  value={form.due}
                  onChange={(e) => setForm({ ...form, due: e.target.value })}
                />
                <TextArea
                  label="Notes"
                  placeholder="Shade number, size break-up, rate agreed…"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  wrapClass="sm:col-span-2 lg:col-span-3"
                />
              </div>
            </FormPage>
            )
}
