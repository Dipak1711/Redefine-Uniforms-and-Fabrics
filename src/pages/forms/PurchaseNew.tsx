import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Truck } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { FormPage } from '@/components/layout/FormPage'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'
import { money, qty as fmtQty } from '@/lib/format'
import { todayISO } from '@/lib/utils'

export default function PurchaseNew() {
  const { data, actions } = useStore()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    date: todayISO(),
    supplier: '',
    rmId: data.fabrics[0]?.id ?? '',
    qty: '',
    rate: '',
    bill: '',
  })

  function submit() {
    const q = Number(form.qty)
    const r = Number(form.rate)
    if (!form.supplier.trim()) return toast('Enter the supplier name.', 'err')
    if (!form.rmId) return toast('Pick the fabric purchased.', 'err')
    if (!q || q <= 0) return toast('Enter the quantity received.', 'err')
    if (!r || r <= 0) return toast('Enter the purchase rate.', 'err')

    actions.addPurchase({
      date: form.date,
      supplier: form.supplier.trim(),
      rmId: form.rmId,
      qty: q,
      rate: r,
      bill: form.bill.trim(),
    })
    toast(`${fmtQty(q)} received into the godown.`, 'ok')
    navigate('/purchase')
  }

  const amount = (Number(form.qty) || 0) * (Number(form.rate) || 0)

  return (
    <FormPage
      backTo="/purchase"
      backLabel="Back to fabric purchase"
      title="Record fabric purchase"
      sub="The quantity is received into the main godown straight away"
      icon={<Truck className="size-[18px]" />}
      onSubmit={submit}
      footerNote={
        amount > 0 ? (
          <span>
            Purchase value: <b className="tnum text-ink-900">{money(amount)}</b>
          </span>
        ) : (
          'Stock updates immediately on save'
        )
      }
      footer={
        <>
            <Button type="button" variant="ghost" onClick={() => navigate('/purchase')}>
              Cancel
            </Button>
              <Button type="submit" variant="gold">
                Receive into godown
              </Button>
            </>
      }
    >
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                <TextField
                  label="Purchase date"
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
                <TextField
                  label="Supplier"
                  required
                  placeholder="e.g. Laxmi Fabrics Pvt Ltd"
                  value={form.supplier}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                  autoFocus
                />
                <TextField
                  label="Supplier bill no."
                  placeholder="optional"
                  value={form.bill}
                  onChange={(e) => setForm({ ...form, bill: e.target.value })}
                />
                <SelectField
                  label="Fabric"
                  required
                  value={form.rmId}
                  onChange={(e) => setForm({ ...form, rmId: e.target.value })}
                >
                  {data.fabrics.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} — {fmtQty(f.stock)} {f.unit} in stock
                    </option>
                  ))}
                </SelectField>
                <TextField
                  label="Quantity received"
                  required
                  inputMode="numeric"
                  placeholder="e.g. 2500"
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                />
                <TextField
                  label="Rate per unit (₹)"
                  required
                  inputMode="numeric"
                  placeholder="e.g. 92"
                  value={form.rate}
                  onChange={(e) => setForm({ ...form, rate: e.target.value })}
                />
              </div>
            </FormPage>
            )
}
