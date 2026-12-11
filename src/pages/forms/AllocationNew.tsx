import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layers } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Bits'
import { useToast } from '@/components/ui/Toast'

export default function AllocationNew() {
  const { data, actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    schoolId: data.schools[0]?.id ?? '',
    locationId: data.locations[0]?.id ?? '',
    qty: '',
    note: '',
  })

  function submit() {
    const q = Number(form.qty)
    if (!q || q <= 0) return toast('Enter the quantity set aside.', 'err')
    actions.addAllocation({
      schoolId: form.schoolId,
      locationId: form.locationId,
      qty: q,
      note: form.note.trim(),
    })
    toast('Allocation recorded.', 'ok')
    navigate('/schools')
  }

  return (
    <FormPage
      backTo="/schools"
      backLabel="Back to schools"
      title="Allocate stock to a school"
      sub="Record what is set aside and which counter will sell it"
      icon={<Layers className="size-[18px]" />}
      onSubmit={submit}
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/schools')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Record allocation
              </Button>
            </>
      }
    >
            <Notice tone="gold">
              This records the plan. Move the actual pieces to that counter from{' '}
              <b>Godown Stock → Transfer</b>, so billing there draws from the right balance.
            </Notice>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                <SelectField
                  label="School"
                  value={form.schoolId}
                  onChange={(e) => setForm({ ...form, schoolId: e.target.value })}
                >
                  {data.schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </SelectField>
                <SelectField
                  label="Will be sold from"
                  value={form.locationId}
                  onChange={(e) => setForm({ ...form, locationId: e.target.value })}
                >
                  {data.locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </SelectField>
                <TextField
                  label="Pieces allocated"
                  required
                  inputMode="numeric"
                  placeholder="e.g. 250"
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                  autoFocus
                />
                <TextArea
                  label="What it covers"
                  placeholder="e.g. Shirt + Pinafore sets, sizes 24–34, camp day 1 & 2"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  wrapClass="sm:col-span-2 lg:col-span-3"
                />
              </div>
            </FormPage>
            )
}
