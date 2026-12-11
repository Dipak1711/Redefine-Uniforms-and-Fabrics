import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeftRight } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { schoolName, stockAt } from '@/store/selectors'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Bits'
import { useToast } from '@/components/ui/Toast'

export default function StockTransfer() {
  const { id } = useParams<{ id: string }>()
  const { data, actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const item = data.items.find((i) => i.id === id)
  const [form, setForm] = useState({
    from: 'loc_godown',
    to: data.meta.activeLocation,
    qty: '',
  })

  if (!item) return <Navigate to="/stock" replace />

  function submit() {
    if (!item) return
    const res = actions.transferStock(item.id, form.from, form.to, Number(form.qty))
    if (!res.ok) return toast(res.msg ?? 'Transfer failed.', 'err')
    toast('Stock transferred.', 'ok')
    navigate('/stock')
  }

  return (
    <FormPage
      backTo="/stock"
      backLabel="Back to godown stock"
      title="Transfer stock between counters"
      sub={`${item.name} · Size ${item.size} · ${schoolName(data, item.schoolId)}`}
      icon={<ArrowLeftRight className="size-[18px]" />}
      onSubmit={submit}
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/stock')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Transfer
              </Button>
            </>
      }
    >
            <Notice tone="ink">
              This is how a camp counter gets stocked before distribution days — move pieces out of the
              godown into that camp, and bills there draw from its own balance.
            </Notice>

              <div className="grid gap-3.5 sm:grid-cols-3">
                <SelectField
                  label="From"
                  value={form.from}
                  onChange={(e) => setForm({ ...form, from: e.target.value })}
                >
                  {data.locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} — {stockAt(item, l.id)} pcs
                    </option>
                  ))}
                </SelectField>
                <SelectField
                  label="To"
                  value={form.to}
                  onChange={(e) => setForm({ ...form, to: e.target.value })}
                >
                  {data.locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} — {stockAt(item, l.id)} pcs
                    </option>
                  ))}
                </SelectField>
                <TextField
                  label="Quantity"
                  required
                  inputMode="numeric"
                  placeholder="Pieces to move"
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                  autoFocus
                />
              </div>
            </FormPage>
            )
}
