import type { AppData, Item, School } from '@/types'
import { uid } from './utils'

/* ============================================================
   Sample data so every screen is usable on first open.
   Settings → Data has "Clear all bills" and "Reset sample data".
   ============================================================ */

const LOCATIONS = [
  { id: 'loc_godown', name: 'Main Godown', kind: 'godown' as const, city: 'Surat' },
  { id: 'loc_showroom', name: 'Showroom — Ring Road', kind: 'showroom' as const, city: 'Surat' },
  { id: 'loc_camp1', name: 'Camp — St. Xavier High', kind: 'camp' as const, city: 'Surat' },
  { id: 'loc_camp2', name: 'Camp — Delhi Public School', kind: 'camp' as const, city: 'Surat' },
]

const SCHOOLS: School[] = [
  {
    id: 'sch_1',
    name: 'St. Xavier High School',
    code: 'SXH',
    city: 'Surat',
    contact: 'Mr. Pandya',
    phone: '98250 11111',
    students: 1200,
    model: 'CAMP',
    campDates: '08 Jun, 09 Jun',
  },
  {
    id: 'sch_2',
    name: 'Delhi Public School',
    code: 'DPS',
    city: 'Surat',
    contact: 'Mrs. Shah',
    phone: '98250 22222',
    students: 1000,
    model: 'B2B',
    campDates: '',
  },
  {
    id: 'sch_3',
    name: 'Shree Vidya Vihar',
    code: 'SVV',
    city: 'Navsari',
    contact: 'Mr. Desai',
    phone: '98250 33333',
    students: 650,
    model: 'SHOWROOM',
    campDates: '',
  },
]

const FABRICS = [
  { id: 'rm_1', name: 'Poly Cotton — Shirting (White)', unit: 'mtr' as const, rate: 92, stock: 2400, reorder: 500 },
  { id: 'rm_2', name: 'Poly Viscose — Suiting (Grey)', unit: 'mtr' as const, rate: 148, stock: 1850, reorder: 500 },
  { id: 'rm_3', name: 'Cotton Twill — Raw / Undyed', unit: 'mtr' as const, rate: 78, stock: 3100, reorder: 800 },
  { id: 'rm_4', name: 'Check Fabric — Pinafore', unit: 'mtr' as const, rate: 118, stock: 420, reorder: 600 },
  { id: 'rm_5', name: 'PT Knit Fabric (Navy)', unit: 'kg' as const, rate: 265, stock: 310, reorder: 150 },
]

const PRODUCTS = [
  { name: 'Half Shirt — White', price: 340, hsn: '6105' },
  { name: 'Full Pant — Grey', price: 520, hsn: '6103' },
  { name: 'Pinafore — Check', price: 580, hsn: '6104' },
  { name: 'PT T-Shirt — Navy', price: 260, hsn: '6109' },
  { name: 'School Sweater', price: 640, hsn: '6110' },
]

const SIZES = ['24', '26', '28', '30', '32', '34']

function buildItems(): Item[] {
  const items: Item[] = []
  SCHOOLS.slice(0, 2).forEach((school, si) => {
    PRODUCTS.forEach((product, pi) => {
      SIZES.forEach((size, zi) => {
        const base = 12 + ((si + 1) * (pi + 2) * (zi + 3) * 7) % 70
        const price = product.price + (Number(size) - 24) * 10
        items.push({
          id: `it_${school.code}_${pi}_${size}`,
          name: product.name,
          size,
          schoolId: school.id,
          hsn: product.hsn,
          price,
          cost: Math.round(price * 0.62),
          reorder: 15,
          stock: {
            loc_godown: base,
            loc_showroom: Math.max(0, base - 9),
            loc_camp1: si === 0 ? Math.max(0, base - 5) : 0,
            loc_camp2: si === 1 ? Math.max(0, base - 7) : 0,
          },
        })
      })
    })
  })
  return items
}

export function seedData(): AppData {
  return {
    meta: {
      version: 1,
      company: {
        name: 'Redefine Uniforms & Fabrics',
        address: 'Ring Road, Surat, Gujarat 395002',
        gstin: '24ABCDE1234F1Z5',
        phone: '+91 98250 00000',
        email: 'billing@redefineuniforms.in',
      },
      gstRate: 5,
      deviceName: 'Main Office',
      activeLocation: 'loc_showroom',
      lastSync: null,
      seq: { B2B: 1, SHOWROOM: 1, CAMP: 1 },
    },
    locations: LOCATIONS,
    schools: SCHOOLS,
    fabrics: FABRICS,
    items: buildItems(),
    purchases: [
      { id: uid('po'), date: '2026-05-10', supplier: 'Laxmi Fabrics Pvt Ltd', rmId: 'rm_1', qty: 2500, rate: 92, bill: 'LF/2026/118' },
      { id: uid('po'), date: '2026-05-14', supplier: 'Surat Textile Mills', rmId: 'rm_2', qty: 2000, rate: 148, bill: 'STM/449' },
      { id: uid('po'), date: '2026-05-18', supplier: 'Balaji Suppliers', rmId: 'rm_3', qty: 3500, rate: 78, bill: 'BS/2026/77' },
    ],
    jobwork: [
      {
        id: uid('jw'),
        type: 'Dyeing',
        vendor: 'Shakti Processors',
        rmId: 'rm_3',
        qtyOut: 900,
        dateOut: '2026-05-21',
        due: '2026-05-28',
        status: 'OUT',
        returns: [],
        notes: 'Navy shade #312',
      },
      {
        id: uid('jw'),
        type: 'Stitching',
        vendor: 'Ganesh Tailoring Unit',
        rmId: 'rm_1',
        qtyOut: 1200,
        dateOut: '2026-05-24',
        due: '2026-06-04',
        status: 'PARTIAL',
        returns: [{ itemId: 'it_SXH_0_28', qty: 180, date: '2026-05-30', rmUsed: 420 }],
        notes: 'Half shirts — St. Xavier',
      },
      {
        id: uid('jw'),
        type: 'Stitching',
        vendor: 'Mahalaxmi Stitchers',
        rmId: 'rm_2',
        qtyOut: 800,
        dateOut: '2026-05-12',
        due: '2026-05-25',
        status: 'CLOSED',
        returns: [{ itemId: 'it_DPS_1_30', qty: 320, date: '2026-05-24', rmUsed: 790 }],
        notes: '',
      },
    ],
    allocations: [
      {
        id: uid('al'),
        date: '2026-05-30',
        schoolId: 'sch_1',
        locationId: 'loc_camp1',
        note: 'Shirt + Pinafore sets, all sizes — camp day 1 & 2',
        qty: 640,
      },
      {
        id: uid('al'),
        date: '2026-06-01',
        schoolId: 'sch_2',
        locationId: 'loc_showroom',
        note: 'Shirt + Full Pant sets for showroom counter',
        qty: 420,
      },
    ],
    invoices: [],
    ledger: [],
  }
}
