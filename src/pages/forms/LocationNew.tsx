import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import type { LocationKind } from '@/types'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Bits'
import { useToast } from '@/components/ui/Toast'

export default function LocationNew() {
  const { actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', kind: 'camp' as LocationKind, city: 'Surat' })

  function submit() {
    if (!form.name.trim()) return toast('Enter the location name.', 'err')
    actions.addLocation({ name: form.name.trim(), kind: form.kind, city: form.city.trim() })
    toast('Location added — it now appears in the billing counter list.', 'ok')
    navigate('/settings')
  }

  return (
    <FormPage
      backTo="/settings"
      backLabel="Back to settings"
      title="Add billing location"
      sub="A new school camp counter, showroom or godown"
      icon={<MapPin className="size-[18px]" />}
      onSubmit={submit}
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/settings')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Add location
              </Button>
            </>
      }
    >
            <Notice tone="ink">
              Each location keeps its own stock, so three to five counters can bill at the same time
              through the peak season without stepping on each other.
            </Notice>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
                <TextField
                  label="Location name"
                  required
                  placeholder="e.g. Camp — Sardar Vidyalaya"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  wrapClass="sm:col-span-2 lg:col-span-6"
                  autoFocus
                />
                <SelectField
                  label="Type"
                  value={form.kind}
                  onChange={(e) => setForm({ ...form, kind: e.target.value as LocationKind })}
                  wrapClass="lg:col-span-3"
                >
                  <option value="camp">School camp counter</option>
                  <option value="showroom">Showroom</option>
                  <option value="godown">Godown</option>
                </SelectField>
                <TextField
                  label="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  wrapClass="lg:col-span-3"
                />
              </div>
            </FormPage>
            )
}
