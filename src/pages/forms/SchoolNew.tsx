import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import type { SchoolModel } from '@/types'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'

export default function SchoolNew() {
  const { actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    code: '',
    city: 'Surat',
    contact: '',
    phone: '',
    students: '',
    model: 'CAMP' as SchoolModel,
    campDates: '',
  })

  function submit() {
    if (!form.name.trim()) return toast('Enter the school name.', 'err')
    if (!form.code.trim()) return toast('Give a short code, e.g. SXH.', 'err')
    actions.addSchool({
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      city: form.city.trim(),
      contact: form.contact.trim(),
      phone: form.phone.trim(),
      students: Number(form.students) || 0,
      model: form.model,
      campDates: form.campDates.trim(),
    })
    toast('School added.', 'ok')
    navigate('/schools')
  }

  return (
    <FormPage
      backTo="/schools"
      backLabel="Back to schools"
      title="Add school tie-up"
      sub="The distribution model decides how bills are raised for this school"
      icon={<GraduationCap className="size-[18px]" />}
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/schools')}>
            Cancel
          </Button>
          <Button variant="gold" onClick={submit}>
            Add school
          </Button>
        </>
      }
    >
      <TextField
        label="School name"
        placeholder="e.g. St. Xavier High School"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Short code"
          placeholder="SXH"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
        />
        <TextField
          label="City"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
        />
        <TextField
          label="Contact person"
          placeholder="e.g. Mr. Pandya"
          value={form.contact}
          onChange={(e) => setForm({ ...form, contact: e.target.value })}
        />
        <TextField
          label="Mobile"
          inputMode="tel"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <TextField
          label="Students"
          inputMode="numeric"
          placeholder="e.g. 1200"
          value={form.students}
          onChange={(e) => setForm({ ...form, students: e.target.value })}
        />
        <SelectField
          label="Distribution model"
          value={form.model}
          onChange={(e) => setForm({ ...form, model: e.target.value as SchoolModel })}
        >
          <option value="B2B">B2B — bulk bill to school</option>
          <option value="SHOWROOM">B2C — parents come to showroom</option>
          <option value="CAMP">B2C — camp at school campus</option>
        </SelectField>
      </div>

      <TextField
        label="Camp days"
        placeholder="e.g. 08 Jun, 09 Jun"
        hint="Only for schools where a distribution camp is set up."
        value={form.campDates}
        onChange={(e) => setForm({ ...form, campDates: e.target.value })}
      />
    </FormPage>
  )
}
