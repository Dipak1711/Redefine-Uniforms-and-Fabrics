import type { AppData, BillType, Item } from '@/types'
import { localISO, sum, todayISO } from '@/lib/utils'

export const totalStock = (item: Item) => sum(Object.values(item.stock).map((n) => n || 0))
export const stockAt = (item: Item, locId: string) => item.stock[locId] ?? 0
export const itemLabel = (item: Item) => `${item.name} · Size ${item.size}`

export const locName = (d: AppData, id: string | null) =>
  d.locations.find((l) => l.id === id)?.name ?? '—'
export const schoolName = (d: AppData, id: string | null) =>
  d.schools.find((s) => s.id === id)?.name ?? '—'
export const schoolCode = (d: AppData, id: string | null) =>
  d.schools.find((s) => s.id === id)?.code ?? '—'
export const fabricName = (d: AppData, id: string) =>
  d.fabrics.find((f) => f.id === id)?.name ?? '—'

export const finishedStockValue = (d: AppData) =>
  sum(d.items.map((i) => totalStock(i) * i.cost))
export const fabricStockValue = (d: AppData) => sum(d.fabrics.map((f) => f.stock * f.rate))

export const lowStockItems = (d: AppData) =>
  d.items
    .filter((i) => totalStock(i) <= i.reorder)
    .sort((a, b) => totalStock(a) - totalStock(b))

export const unsyncedInvoices = (d: AppData) => d.invoices.filter((i) => !i.synced)

export function stats(d: AppData) {
  const today = todayISO()
  const todays = d.invoices.filter((i) => i.date === today)
  return {
    finishedUnits: sum(d.items.map(totalStock)),
    stockValue: finishedStockValue(d) + fabricStockValue(d),
    fabricMtr: sum(d.fabrics.filter((f) => f.unit === 'mtr').map((f) => f.stock)),
    todaySales: sum(todays.map((i) => i.total)),
    todayBills: todays.length,
    seasonSales: sum(d.invoices.map((i) => i.total)),
    bills: d.invoices.length,
    pendingSync: unsyncedInvoices(d).length,
    openJobWork: d.jobwork.filter((j) => j.status !== 'CLOSED').length,
    lowStock: lowStockItems(d).length,
    piecesSold: sum(d.invoices.flatMap((i) => i.lines.map((l) => l.qty))),
  }
}

export function salesByType(d: AppData) {
  const types: BillType[] = ['B2B', 'SHOWROOM', 'CAMP']
  return types.map((key) => {
    const list = d.invoices.filter((i) => i.type === key)
    return {
      key,
      count: list.length,
      amount: sum(list.map((i) => i.total)),
      pieces: sum(list.flatMap((i) => i.lines.map((l) => l.qty))),
    }
  })
}

export function salesByLocation(d: AppData) {
  return d.locations
    .map((l) => {
      const list = d.invoices.filter((i) => i.locationId === l.id)
      return { id: l.id, name: l.name, kind: l.kind, count: list.length, amount: sum(list.map((i) => i.total)) }
    })
    .sort((a, b) => b.amount - a.amount)
}

export function salesBySchool(d: AppData) {
  return d.schools
    .map((s) => {
      const list = d.invoices.filter((i) => i.schoolId === s.id)
      return {
        id: s.id,
        name: s.name,
        code: s.code,
        city: s.city,
        model: s.model,
        students: s.students,
        count: list.length,
        pieces: sum(list.flatMap((i) => i.lines.map((l) => l.qty))),
        amount: sum(list.map((i) => i.total)),
      }
    })
    .sort((a, b) => b.amount - a.amount)
}

export function topItems(d: AppData, limit = 8) {
  const tally = new Map<string, { name: string; size: string; qty: number; amount: number }>()
  d.invoices.forEach((inv) =>
    inv.lines.forEach((l) => {
      const row = tally.get(l.itemId) ?? { name: l.name, size: l.size, qty: 0, amount: 0 }
      row.qty += l.qty
      row.amount += l.qty * l.rate
      tally.set(l.itemId, row)
    }),
  )
  return [...tally.entries()]
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, limit)
}

/** Last 7 calendar days of billing, for the dashboard trend. */
export function dailySales(d: AppData, days = 7) {
  const out: { date: string; label: string; amount: number; bills: number }[] = []
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date()
    dt.setDate(dt.getDate() - i)
    const iso = localISO(dt)
    const list = d.invoices.filter((inv) => inv.date === iso)
    out.push({
      date: iso,
      label: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      amount: sum(list.map((x) => x.total)),
      bills: list.length,
    })
  }
  return out
}
