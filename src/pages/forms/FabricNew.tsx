import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PackagePlus } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'

export default function FabricNew() {
  const { actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', unit: 'mtr', rate: '', reorder: '500' })

  function submit() {
    if (!form.name.trim()) return toast('Give the fabric a name.', 'err')
    actions.addFabric({
      name: form.name.trim(),
      unit: form.unit === 'kg' ? 'kg' : 'mtr',
      rate: Number(form.rate) || 0,
      reorder: Number(form.reorder) || 0,
    })
    toast('Fabric added to the master.', 'ok')
    navigate('/purchase')
  }

  return (
    <FormPage
      backTo="/purchase"
      backLabel="Back to fabric purchase"
      title="New fabric type"
      sub="Added to the fabric master with zero stock"
      icon={<PackagePlus className="size-[18px]" />}
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/purchase')}>
            Cancel
          </Button>
          <Button variant="gold" onClick={submit}>
            Add fabric
          </Button>
        </>
      }
    >
      <TextField
        label="Fabric name"
        placeholder="e.g. Poly Cotton — Shirting (Sky)"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Unit"
          value={form.unit}
          onChange={(e) => setForm({ ...form, unit: e.target.value })}
        >
          <option value="mtr">Metre</option>
          <option value="kg">Kilogram</option>
        </SelectField>
        <TextField
          label="Standard rate (₹)"
          inputMode="numeric"
          value={form.rate}
          onChange={(e) => setForm({ ...form, rate: e.target.value })}
        />
      </div>
      <TextField
        label="Re-order level"
        inputMode="numeric"
        hint="You get an alert on the dashboard once stock falls to this level."
        value={form.reorder}
        onChange={(e) => setForm({ ...form, reorder: e.target.value })}
      />
    </FormPage>
  )
}
