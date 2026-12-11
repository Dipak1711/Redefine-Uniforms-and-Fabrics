import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { schoolName, stockAt } from '@/store/selectors'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'

export default function StockAdjust() {
  const { id } = useParams<{ id: string }>()
  const { data, actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const item = data.items.find((i) => i.id === id)
  const [form, setForm] = useState({ locId: data.meta.activeLocation, qty: '', note: '' })

  if (!item) return <Navigate to="/stock" replace />

  function submit() {
    if (!item) return
    const n = Number(form.qty)
    if (!n) return toast('Enter a quantity — use a minus sign to reduce.', 'err')
    actions.adjustStock(item.id, form.locId, n, form.note.trim())
    toast('Stock adjusted.', 'ok')
    navigate('/stock')
  }

  return (
    <FormPage
      backTo="/stock"
      backLabel="Back to godown stock"
      title="Adjust stock"
      sub={`${item.name} · Size ${item.size} · ${schoolName(data, item.schoolId)}`}
      icon={<SlidersHorizontal className="size-[18px]" />}
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/stock')}>
            Cancel
          </Button>
          <Button onClick={submit}>Save adjustment</Button>
        </>
      }
    >
      <SelectField
        label="Location"
        value={form.locId}
        onChange={(e) => setForm({ ...form, locId: e.target.value })}
      >
        {data.locations.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name} — {stockAt(item, l.id)} pcs
          </option>
        ))}
      </SelectField>

      <TextField
        label="Quantity"
        placeholder="e.g. 25 to add, -4 to reduce"
        hint="Use a minus sign for damage, loss or a physical-count correction."
        value={form.qty}
        onChange={(e) => setForm({ ...form, qty: e.target.value })}
      />

      <TextField
        label="Reason"
        placeholder="Opening stock, damaged piece, physical count…"
        value={form.note}
        onChange={(e) => setForm({ ...form, note: e.target.value })}
      />
    </FormPage>
  )
}
