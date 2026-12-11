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
      onSubmit={submit}
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/purchase')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Add fabric
              </Button>
            </>
      }
    >
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
                <TextField
                  label="Fabric name"
                  required
                  placeholder="e.g. Poly Cotton — Shirting (Sky)"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  wrapClass="sm:col-span-2 lg:col-span-5"
                  autoFocus
                />
                <SelectField
                  label="Unit"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  wrapClass="lg:col-span-2"
                >
                  <option value="mtr">Metre</option>
                  <option value="kg">Kilogram</option>
                </SelectField>
                <TextField
                  label="Standard rate (₹)"
                  inputMode="numeric"
                  placeholder="e.g. 92"
                  value={form.rate}
                  onChange={(e) => setForm({ ...form, rate: e.target.value })}
                  wrapClass="lg:col-span-2"
                />
                <TextField
                  label="Re-order level"
                  inputMode="numeric"
                  hint="Alert threshold on dashboard."
                  value={form.reorder}
                  onChange={(e) => setForm({ ...form, reorder: e.target.value })}
                  wrapClass="lg:col-span-3"
                />
              </div>
            </FormPage>
            )
}
