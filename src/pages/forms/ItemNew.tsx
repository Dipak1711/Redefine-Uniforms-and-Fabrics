import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Boxes } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Bits'
import { useToast } from '@/components/ui/Toast'

export default function ItemNew() {
  const { data, actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    size: '',
    schoolId: data.schools[0]?.id ?? '',
    hsn: '',
    price: '',
    cost: '',
    reorder: '15',
  })

  function submit() {
    if (!form.name.trim()) return toast('Enter the item name.', 'err')
    if (!form.size.trim()) return toast('Enter the size.', 'err')
    actions.addItem({
      name: form.name.trim(),
      size: form.size.trim(),
      schoolId: form.schoolId,
      hsn: form.hsn.trim(),
      price: Number(form.price) || 0,
      cost: Number(form.cost) || 0,
      reorder: Number(form.reorder) || 0,
    })
    toast('Uniform item added. Receive stock through job work, or adjust it in.', 'ok')
    navigate('/stock')
  }

  return (
    <FormPage
      backTo="/stock"
      backLabel="Back to godown stock"
      title="New uniform item"
      sub="One item per garment per size, mapped to a school"
      icon={<Boxes className="size-[18px]" />}
      onSubmit={submit}
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/stock')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Add item
              </Button>
            </>
      }
    >
            <Notice tone="ink">
              Sizes are separate items, so stock and re-order alerts work size-wise — which is what camps
              run out of first.
            </Notice>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
                <TextField
                  label="Item name"
                  required
                  placeholder="e.g. Half Shirt — White"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  wrapClass="sm:col-span-2 lg:col-span-5"
                  autoFocus
                />
                <TextField
                  label="Size"
                  required
                  placeholder="e.g. 28"
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                  wrapClass="lg:col-span-2"
                />
                <SelectField
                  label="School"
                  value={form.schoolId}
                  onChange={(e) => setForm({ ...form, schoolId: e.target.value })}
                  wrapClass="lg:col-span-5"
                >
                  {data.schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </SelectField>
                <TextField
                  label="Selling price (₹)"
                  inputMode="numeric"
                  placeholder="e.g. 380"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  wrapClass="lg:col-span-3"
                />
                <TextField
                  label="Cost (₹)"
                  inputMode="numeric"
                  placeholder="e.g. 240"
                  hint="Used for stock valuation."
                  value={form.cost}
                  onChange={(e) => setForm({ ...form, cost: e.target.value })}
                  wrapClass="lg:col-span-3"
                />
                <TextField
                  label="HSN code"
                  placeholder="e.g. 6105"
                  value={form.hsn}
                  onChange={(e) => setForm({ ...form, hsn: e.target.value })}
                  wrapClass="lg:col-span-3"
                />
                <TextField
                  label="Re-order level"
                  inputMode="numeric"
                  value={form.reorder}
                  onChange={(e) => setForm({ ...form, reorder: e.target.value })}
                  wrapClass="lg:col-span-3"
                />
              </div>
            </FormPage>
            )
}
