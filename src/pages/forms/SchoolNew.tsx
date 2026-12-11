import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import type { SchoolModel } from '@/types'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { Badge, BILL_TONE } from '@/components/ui/Badge'
import { SelectField, TextField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'
import { BILL_SHORT } from '@/lib/format'

function suggestCode(name: string) {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return ''
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase()
  return words
    .slice(0, 4)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

export default function SchoolNew() {
  const { actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const [codeEdited, setCodeEdited] = useState(false)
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

  function onNameChange(name: string) {
    setForm((prev) => ({
      ...prev,
      name,
      code: codeEdited ? prev.code : suggestCode(name),
    }))
  }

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
      campDates: form.model === 'CAMP' ? form.campDates.trim() : '',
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
      onSubmit={submit}
      footerNote={
        <span className="inline-flex items-center gap-2">
          Billing mode: <Badge tone={BILL_TONE[form.model]}>{BILL_SHORT[form.model]}</Badge>
        </span>
      }
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/schools')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Add school
              </Button>
            </>
      }
    >
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
                <TextField
                  label="School name"
                  required
                  placeholder="e.g. St. Xavier High School"
                  value={form.name}
                  onChange={(e) => onNameChange(e.target.value)}
                  wrapClass="sm:col-span-2 lg:col-span-6"
                  autoFocus
                />
                <TextField
                  label="Short code"
                  required
                  placeholder="SXH"
                  suffix={<span className="text-[10.5px] font-normal text-slate-400">Auto-suggested</span>}
                  value={form.code}
                  onChange={(e) => {
                    setCodeEdited(true)
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }}
                  className="uppercase"
                  wrapClass="lg:col-span-3"
                />
                <TextField
                  label="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  wrapClass="lg:col-span-3"
                />

                <TextField
                  label="Contact person"
                  placeholder="e.g. Mr. Pandya"
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  wrapClass="lg:col-span-4"
                />
                <TextField
                  label="Mobile"
                  inputMode="tel"
                  placeholder="e.g. 98250 11223"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  wrapClass="lg:col-span-4"
                />
                <TextField
                  label="Students"
                  inputMode="numeric"
                  placeholder="e.g. 1200"
                  value={form.students}
                  onChange={(e) => setForm({ ...form, students: e.target.value })}
                  wrapClass="lg:col-span-4"
                />

                <SelectField
                  label="Distribution model"
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value as SchoolModel })}
                  wrapClass="lg:col-span-6"
                >
                  <option value="B2B">B2B — bulk bill to school</option>
                  <option value="SHOWROOM">B2C — parents come to showroom</option>
                  <option value="CAMP">B2C — camp at school campus</option>
                </SelectField>
                <TextField
                  label="Camp days"
                  placeholder={form.model === 'CAMP' ? 'e.g. 08 Jun, 09 Jun' : 'Not needed for this model'}
                  disabled={form.model !== 'CAMP'}
                  hint={
                    form.model === 'CAMP'
                      ? 'Dates when the campus distribution counter will run.'
                      : 'Available when "B2C — camp at school campus" is selected.'
                  }
                  value={form.model === 'CAMP' ? form.campDates : ''}
                  onChange={(e) => setForm({ ...form, campDates: e.target.value })}
                  wrapClass="lg:col-span-6"
                />
              </div>
            </FormPage>
            )
}
