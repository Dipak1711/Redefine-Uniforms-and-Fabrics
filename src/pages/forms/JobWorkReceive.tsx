import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { PackageCheck } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { fabricName, itemLabel, schoolCode } from '@/store/selectors'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Bits'
import { useToast } from '@/components/ui/Toast'
import { dateLong, qty as fmtQty } from '@/lib/format'
import { sum } from '@/lib/utils'

export default function JobWorkReceive() {
  const { id } = useParams<{ id: string }>()
  const { data, actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const job = data.jobwork.find((j) => j.id === id)
  const [form, setForm] = useState({ itemId: '', qty: '', rmUsed: '', close: false })

  if (!job) return <Navigate to="/jobwork" replace />

  const already = sum(job.returns.map((r) => r.qty))

  function submit() {
    if (!job) return
    const res = actions.receiveJobWork(
      job.id,
      form.itemId,
      Number(form.qty),
      Number(form.rmUsed) || 0,
      form.close,
    )
    if (!res.ok) return toast(res.msg ?? 'Could not receive.', 'err')
    toast(`${fmtQty(Number(form.qty))} pcs added to godown stock.`, 'ok')
    navigate('/jobwork')
  }

  return (
    <FormPage
      backTo="/jobwork"
      backLabel="Back to job work register"
      title={`Receive from ${job.vendor}`}
      sub="Finished pieces are added to the main godown"
      icon={<PackageCheck className="size-[18px]" />}
      onSubmit={submit}
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/jobwork')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Add to godown
              </Button>
            </>
      }
    >
            <Notice tone="ink">
              <b>{job.type}</b> · {fabricName(data, job.rmId)} · {fmtQty(job.qtyOut)} sent out on{' '}
              {dateLong(job.dateOut)}
              {already > 0 ? ` · ${fmtQty(already)} pcs already received` : ''}
            </Notice>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                <SelectField
                  label="Finished item received"
                  required
                  value={form.itemId}
                  onChange={(e) => setForm({ ...form, itemId: e.target.value })}
                >
                  <option value="">Select item…</option>
                  {data.items.map((i) => (
                    <option key={i.id} value={i.id}>
                      [{schoolCode(data, i.schoolId)}] {itemLabel(i)}
                    </option>
                  ))}
                </SelectField>
                <TextField
                  label="Pieces received"
                  required
                  inputMode="numeric"
                  placeholder="e.g. 180"
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                />
                <TextField
                  label="Fabric consumed"
                  inputMode="numeric"
                  placeholder="optional"
                  hint="For wastage tracking only."
                  value={form.rmUsed}
                  onChange={(e) => setForm({ ...form, rmUsed: e.target.value })}
                />
              </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-[13px] transition-colors hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={form.close}
                    onChange={(e) => setForm({ ...form, close: e.target.checked })}
                    className="size-4 accent-ink-700"
                  />
                  <span>
                    Close this job work order — nothing more is expected from <b>{job.vendor}</b>
                  </span>
                </label>
              </FormPage>
              )
}
