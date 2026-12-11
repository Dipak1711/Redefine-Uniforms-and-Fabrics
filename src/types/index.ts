/* ============================================================
   Domain types — the whole business model in one file.
   ============================================================ */

export type LocationKind = 'godown' | 'showroom' | 'camp'
export type BillType = 'B2B' | 'SHOWROOM' | 'CAMP'
export type SchoolModel = 'B2B' | 'SHOWROOM' | 'CAMP'
export type JobWorkType = 'Dyeing' | 'Stitching'
export type JobWorkStatus = 'OUT' | 'PARTIAL' | 'CLOSED'
export type PayMode = 'Cash' | 'UPI' | 'Card' | 'Credit'
export type MoveKind =
  | 'PURCHASE'
  | 'JOBWORK_OUT'
  | 'JOBWORK_IN'
  | 'TRANSFER'
  | 'ADJUST'
  | 'SALE'
  | 'SALE_SYNC'

export interface Loc {
  id: string
  name: string
  kind: LocationKind
  city: string
}

export interface School {
  id: string
  name: string
  code: string
  city: string
  contact: string
  phone: string
  students: number
  model: SchoolModel
  campDates: string
}

/** Raw fabric held in the godown, measured in mtr or kg. */
export interface Fabric {
  id: string
  name: string
  unit: 'mtr' | 'kg'
  rate: number
  stock: number
  reorder: number
}

/** A finished uniform SKU: one garment in one size for one school. */
export interface Item {
  id: string
  name: string
  size: string
  schoolId: string
  hsn: string
  price: number
  cost: number
  reorder: number
  /** quantity on hand per location id */
  stock: Record<string, number>
}

export interface Purchase {
  id: string
  date: string
  supplier: string
  rmId: string
  qty: number
  rate: number
  bill: string
}

export interface JobWorkReturn {
  itemId: string
  qty: number
  date: string
  rmUsed: number
}

export interface JobWork {
  id: string
  type: JobWorkType
  vendor: string
  rmId: string
  qtyOut: number
  dateOut: string
  due: string
  status: JobWorkStatus
  returns: JobWorkReturn[]
  notes: string
}

export interface Allocation {
  id: string
  date: string
  schoolId: string
  locationId: string
  note: string
  qty: number
}

export interface InvoiceLine {
  itemId: string
  name: string
  size: string
  hsn: string
  qty: number
  rate: number
}

export interface Invoice {
  id: string
  no: string
  type: BillType
  at: string
  date: string
  locationId: string
  schoolId: string | null
  customer: { name: string; phone: string; student: string; grade: string }
  lines: InvoiceLine[]
  discount: number
  gstRate: number
  subTotal: number
  gst: number
  total: number
  payMode: PayMode
  note: string
  device: string
  synced: boolean
  importedFrom?: string
}

export interface LedgerEntry {
  id: string
  at: string
  kind: MoveKind
  itemId?: string
  rmId?: string
  locId?: string
  qty: number
  note: string
}

export interface Company {
  name: string
  address: string
  gstin: string
  phone: string
  email: string
}

export interface Meta {
  version: number
  company: Company
  gstRate: number
  deviceName: string
  activeLocation: string
  lastSync: string | null
  seq: Record<BillType, number>
}

export interface AppData {
  meta: Meta
  locations: Loc[]
  schools: School[]
  fabrics: Fabric[]
  items: Item[]
  purchases: Purchase[]
  jobwork: JobWork[]
  allocations: Allocation[]
  invoices: Invoice[]
  ledger: LedgerEntry[]
}

/** The file a camp device exports and the main office imports. */
export interface SyncPacket {
  format: 'RUF-SYNC-PACKET'
  version: 1
  device: string
  createdAt: string
  invoices: Invoice[]
}
