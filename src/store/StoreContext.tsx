import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  Allocation,
  AppData,
  Company,
  Fabric,
  Invoice,
  Item,
  JobWork,
  Loc,
  Meta,
  Purchase,
  School,
  SyncPacket,
} from '@/types'
import { loadData, persist } from './storage'
import { seedData } from '@/lib/seed'
import { nowISO, todayISO, uid } from '@/lib/utils'

type Result = { ok: boolean; msg?: string }

export type NewInvoice = Omit<Invoice, 'id' | 'no' | 'at' | 'date' | 'device' | 'synced'>

interface Actions {
  setMeta: (patch: Partial<Meta>) => void
  setCompany: (patch: Partial<Company>) => void
  setActiveLocation: (id: string) => void

  addPurchase: (p: Omit<Purchase, 'id'>) => void
  addFabric: (f: Omit<Fabric, 'id' | 'stock'>) => void
  addItem: (i: Omit<Item, 'id' | 'stock'>) => void
  addSchool: (s: Omit<School, 'id'>) => void
  addLocation: (l: Omit<Loc, 'id'>) => void
  addAllocation: (a: Omit<Allocation, 'id' | 'date'>) => void

  dispatchJobWork: (j: Omit<JobWork, 'id' | 'status' | 'returns'>) => Result
  receiveJobWork: (
    jobId: string,
    itemId: string,
    qty: number,
    rmUsed: number,
    close: boolean,
  ) => Result

  transferStock: (itemId: string, from: string, to: string, qty: number) => Result
  adjustStock: (itemId: string, locId: string, qty: number, note: string) => void

  saveInvoice: (draft: NewInvoice) => Invoice
  markAllSynced: () => number
  importPacket: (packet: SyncPacket) => { ok: boolean; added: number; dup: number; msg?: string }

  clearInvoices: () => void
  resetSample: () => void
  restoreBackup: (data: AppData) => Result
}

interface StoreValue {
  data: AppData
  actions: Actions
}

const StoreCtx = createContext<StoreValue | null>(null)

const LEDGER_CAP = 500

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData())

  // Actions read the freshest snapshot through this ref, which lets them
  // stay referentially stable AND return values (e.g. the saved invoice).
  const ref = useRef(data)
  ref.current = data

  useEffect(() => {
    persist(data)
  }, [data])

  const commit = useCallback((next: AppData) => {
    ref.current = next
    setData(next)
  }, [])

  const actions = useMemo<Actions>(() => {
    const trimLedger = (d: AppData) => {
      if (d.ledger.length > LEDGER_CAP) d.ledger = d.ledger.slice(0, LEDGER_CAP)
      return d
    }

    /** Shallow clone of the parts an action touches. */
    const draft = (): AppData => {
      const d = ref.current
      return {
        ...d,
        meta: { ...d.meta, company: { ...d.meta.company }, seq: { ...d.meta.seq } },
        locations: [...d.locations],
        schools: [...d.schools],
        fabrics: d.fabrics.map((f) => ({ ...f })),
        items: d.items.map((i) => ({ ...i, stock: { ...i.stock } })),
        purchases: [...d.purchases],
        jobwork: d.jobwork.map((j) => ({ ...j, returns: [...j.returns] })),
        allocations: [...d.allocations],
        invoices: [...d.invoices],
        ledger: [...d.ledger],
      }
    }

    const log = (
      d: AppData,
      e: { kind: AppData['ledger'][number]['kind']; qty: number; note: string; itemId?: string; rmId?: string; locId?: string },
    ) => {
      d.ledger.unshift({ id: uid('lg'), at: nowISO(), ...e })
    }

    return {
      setMeta(patch) {
        const d = draft()
        d.meta = { ...d.meta, ...patch }
        commit(d)
      },
      setCompany(patch) {
        const d = draft()
        d.meta.company = { ...d.meta.company, ...patch }
        commit(d)
      },
      setActiveLocation(id) {
        const d = draft()
        d.meta.activeLocation = id
        commit(d)
      },

      addPurchase(p) {
        const d = draft()
        const fabric = d.fabrics.find((f) => f.id === p.rmId)
        if (!fabric) return
        fabric.stock += p.qty
        fabric.rate = p.rate || fabric.rate
        d.purchases = [{ id: uid('po'), ...p }, ...d.purchases]
        log(d, { kind: 'PURCHASE', qty: p.qty, rmId: p.rmId, note: `${p.supplier} · ${p.bill || 'no bill no.'}` })
        commit(trimLedger(d))
      },
      addFabric(f) {
        const d = draft()
        d.fabrics = [...d.fabrics, { id: uid('rm'), stock: 0, ...f }]
        commit(d)
      },
      addItem(i) {
        const d = draft()
        const stock: Record<string, number> = {}
        d.locations.forEach((l) => (stock[l.id] = 0))
        d.items = [...d.items, { id: uid('it'), stock, ...i }]
        commit(d)
      },
      addSchool(s) {
        const d = draft()
        d.schools = [...d.schools, { id: uid('sch'), ...s }]
        commit(d)
      },
      addLocation(l) {
        const d = draft()
        d.locations = [...d.locations, { id: uid('loc'), ...l }]
        commit(d)
      },
      addAllocation(a) {
        const d = draft()
        d.allocations = [{ id: uid('al'), date: todayISO(), ...a }, ...d.allocations]
        commit(d)
      },

      dispatchJobWork(j) {
        const d = draft()
        const fabric = d.fabrics.find((f) => f.id === j.rmId)
        if (!fabric) return { ok: false, msg: 'Pick a fabric first.' }
        if (fabric.stock < j.qtyOut)
          return { ok: false, msg: `Only ${fabric.stock} ${fabric.unit} of that fabric in the godown.` }
        fabric.stock -= j.qtyOut
        d.jobwork = [{ id: uid('jw'), status: 'OUT', returns: [], ...j }, ...d.jobwork]
        log(d, {
          kind: 'JOBWORK_OUT',
          qty: -j.qtyOut,
          rmId: j.rmId,
          note: `${j.type} → ${j.vendor}`,
        })
        commit(trimLedger(d))
        return { ok: true }
      },
      receiveJobWork(jobId, itemId, qty, rmUsed, close) {
        const d = draft()
        const job = d.jobwork.find((x) => x.id === jobId)
        if (!job) return { ok: false, msg: 'Job work not found.' }
        if (qty <= 0) return { ok: false, msg: 'Enter the quantity received.' }
        const item = d.items.find((x) => x.id === itemId)
        if (!item) return { ok: false, msg: 'Pick the finished item received.' }

        job.returns = [...job.returns, { itemId, qty, date: todayISO(), rmUsed }]
        job.status = close ? 'CLOSED' : 'PARTIAL'
        item.stock.loc_godown = (item.stock.loc_godown ?? 0) + qty
        log(d, {
          kind: 'JOBWORK_IN',
          qty,
          itemId,
          locId: 'loc_godown',
          note: `Received from ${job.vendor}`,
        })
        commit(trimLedger(d))
        return { ok: true }
      },

      transferStock(itemId, from, to, qty) {
        const d = draft()
        const item = d.items.find((i) => i.id === itemId)
        if (!item) return { ok: false, msg: 'Item not found.' }
        if (from === to) return { ok: false, msg: 'Pick two different locations.' }
        if (qty <= 0) return { ok: false, msg: 'Enter a quantity.' }
        if ((item.stock[from] ?? 0) < qty)
          return { ok: false, msg: `Only ${item.stock[from] ?? 0} pcs at the source location.` }
        item.stock[from] = (item.stock[from] ?? 0) - qty
        item.stock[to] = (item.stock[to] ?? 0) + qty
        const toName = d.locations.find((l) => l.id === to)?.name ?? to
        const fromName = d.locations.find((l) => l.id === from)?.name ?? from
        log(d, { kind: 'TRANSFER', qty, itemId, locId: to, note: `${fromName} → ${toName}` })
        commit(trimLedger(d))
        return { ok: true }
      },
      adjustStock(itemId, locId, qty, note) {
        const d = draft()
        const item = d.items.find((i) => i.id === itemId)
        if (!item) return
        item.stock[locId] = Math.max(0, (item.stock[locId] ?? 0) + qty)
        log(d, { kind: 'ADJUST', qty, itemId, locId, note: note || 'Manual adjustment' })
        commit(trimLedger(d))
      },

      saveInvoice(input) {
        const d = draft()
        const seq = d.meta.seq[input.type] ?? 1
        const prefix = input.type === 'B2B' ? 'RUF/B2B/' : input.type === 'CAMP' ? 'RUF/CMP/' : 'RUF/RTL/'
        const yr = String(new Date().getFullYear()).slice(2)
        const invoice: Invoice = {
          id: uid('inv'),
          no: `${prefix}${yr}/${String(seq).padStart(4, '0')}`,
          at: nowISO(),
          date: todayISO(),
          device: d.meta.deviceName,
          synced: false,
          ...input,
        }
        invoice.lines.forEach((line) => {
          const item = d.items.find((i) => i.id === line.itemId)
          if (!item) return
          item.stock[invoice.locationId] = Math.max(
            0,
            (item.stock[invoice.locationId] ?? 0) - line.qty,
          )
          log(d, {
            kind: 'SALE',
            qty: -line.qty,
            itemId: line.itemId,
            locId: invoice.locationId,
            note: `Billed ${invoice.no}`,
          })
        })
        d.meta.seq = { ...d.meta.seq, [input.type]: seq + 1 }
        d.invoices = [invoice, ...d.invoices]
        commit(trimLedger(d))
        return invoice
      },

      markAllSynced() {
        const d = draft()
        let n = 0
        d.invoices = d.invoices.map((inv) => {
          if (inv.synced) return inv
          n++
          return { ...inv, synced: true }
        })
        d.meta.lastSync = nowISO()
        commit(d)
        return n
      },

      importPacket(packet) {
        if (!packet || packet.format !== 'RUF-SYNC-PACKET' || !Array.isArray(packet.invoices)) {
          return { ok: false, added: 0, dup: 0, msg: 'That file is not a Redefine sync packet.' }
        }
        const d = draft()
        const seen = new Set(d.invoices.map((i) => i.no))
        let added = 0
        let dup = 0
        packet.invoices.forEach((inv) => {
          if (seen.has(inv.no)) {
            dup++
            return
          }
          const rec: Invoice = { ...inv, synced: true, importedFrom: packet.device }
          rec.lines.forEach((line) => {
            const item = d.items.find((i) => i.id === line.itemId)
            if (!item) return
            item.stock[rec.locationId] = Math.max(0, (item.stock[rec.locationId] ?? 0) - line.qty)
            log(d, {
              kind: 'SALE_SYNC',
              qty: -line.qty,
              itemId: line.itemId,
              locId: rec.locationId,
              note: `Synced ${rec.no} from ${packet.device}`,
            })
          })
          d.invoices = [rec, ...d.invoices]
          seen.add(rec.no)
          added++
        })
        d.meta.lastSync = nowISO()
        commit(trimLedger(d))
        return { ok: true, added, dup }
      },

      clearInvoices() {
        const d = draft()
        d.invoices = []
        d.ledger = d.ledger.filter((l) => l.kind !== 'SALE' && l.kind !== 'SALE_SYNC')
        d.meta.seq = { B2B: 1, SHOWROOM: 1, CAMP: 1 }
        d.meta.lastSync = null
        commit(d)
      },
      resetSample() {
        commit(seedData())
      },
      restoreBackup(incoming) {
        if (!incoming || !incoming.meta || !Array.isArray(incoming.items)) {
          return { ok: false, msg: 'That file is not a full backup of this app.' }
        }
        commit(incoming)
        return { ok: true }
      },
    }
  }, [commit])

  const value = useMemo(() => ({ data, actions }), [data, actions])
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
