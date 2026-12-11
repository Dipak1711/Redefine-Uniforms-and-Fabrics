const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})
const inrPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
})
const num = new Intl.NumberFormat('en-IN')

/** ₹1,24,500 — the house format for every money figure on screen. */
export const money = (n: number) => inr.format(Math.round(n || 0))
/** ₹1,24,500.00 — invoice lines and totals only. */
export const moneyExact = (n: number) => inrPaise.format(n || 0)
export const qty = (n: number) => num.format(n || 0)

/** "1 bill" vs "2 bills", "1 piece" vs "0 pieces" */
export function plural(n: number, singular: string, pluralWord = `${singular}s`) {
  return `${qty(n)} ${Math.abs(n) === 1 ? singular : pluralWord}`
}

/** 1,24,500 → 1.25 L / 1.2 Cr so KPI tiles never wrap. */
export function moneyShort(n: number) {
  const v = Math.round(n || 0)
  if (Math.abs(v) >= 1e7) return `₹${(v / 1e7).toFixed(2)} Cr`
  if (Math.abs(v) >= 1e5) return `₹${(v / 1e5).toFixed(2)} L`
  if (Math.abs(v) >= 1e3) return `₹${(v / 1e3).toFixed(1)}K`
  return inr.format(v)
}

export function dateLong(iso: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function dateTime(iso: string | null) {
  if (!iso) return 'Never'
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function timeAgo(iso: string | null) {
  if (!iso) return 'never'
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`
  return `${Math.floor(s / 86400)} days ago`
}

export const BILL_LABEL: Record<string, string> = {
  B2B: 'B2B — School Bulk',
  SHOWROOM: 'B2C — Showroom',
  CAMP: 'B2C — School Camp',
}

export const BILL_SHORT: Record<string, string> = {
  B2B: 'B2B Bulk',
  SHOWROOM: 'Showroom',
  CAMP: 'School Camp',
}
