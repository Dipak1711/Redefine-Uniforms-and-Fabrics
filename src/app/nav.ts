import {
  BarChart3,
  Boxes,
  FileText,
  Factory,
  GraduationCap,
  LayoutDashboard,
  ReceiptIndianRupee,
  RefreshCw,
  Settings,
  Truck,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  path: string
  label: string
  icon: LucideIcon
  title: string
  sub: string
  group: 'Operations' | 'Billing' | 'Insights'
  hotkey?: string
  badge?: 'sync'
}

export const NAV: NavItem[] = [
  {
    path: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    title: 'Dashboard',
    sub: 'Season position — stock, billing and pending sync at a glance',
    group: 'Operations',
  },
  {
    path: '/purchase',
    label: 'Fabric Purchase',
    icon: Truck,
    title: 'Fabric Purchase',
    sub: 'Raw fabric bought in and received into the main godown',
    group: 'Operations',
  },
  {
    path: '/jobwork',
    label: 'Dyeing & Job Work',
    icon: Factory,
    title: 'Dyeing & Job Work',
    sub: 'Fabric sent out for dyeing or stitching, and finished pieces received back',
    group: 'Operations',
  },
  {
    path: '/stock',
    label: 'Godown Stock',
    icon: Boxes,
    title: 'Godown Stock',
    sub: 'Finished uniforms and fabric on hand, location by location',
    group: 'Operations',
  },
  {
    path: '/schools',
    label: 'Schools & Allocation',
    icon: GraduationCap,
    title: 'Schools & Allocation',
    sub: 'School tie-ups, distribution model and stock set aside for each',
    group: 'Operations',
  },
  {
    path: '/billing',
    label: 'New Bill',
    icon: ReceiptIndianRupee,
    title: 'New Bill',
    sub: 'B2B school bulk, showroom retail and on-site camp billing',
    group: 'Billing',
    hotkey: 'F2',
  },
  {
    path: '/invoices',
    label: 'All Invoices',
    icon: FileText,
    title: 'All Invoices',
    sub: 'Every bill raised on this device, with sync status',
    group: 'Billing',
  },
  {
    path: '/sync',
    label: 'Offline Sync',
    icon: RefreshCw,
    title: 'Offline Sync',
    sub: 'Carry camp billing back to the main system when internet returns',
    group: 'Billing',
    badge: 'sync',
  },
  {
    path: '/reports',
    label: 'Reports',
    icon: BarChart3,
    title: 'Reports',
    sub: 'Sales by channel, school, location and item',
    group: 'Insights',
  },
  {
    path: '/settings',
    label: 'Settings',
    icon: Settings,
    title: 'Settings',
    sub: 'Company details, locations, device name and data management',
    group: 'Insights',
  },
]

export const GROUPS: NavItem['group'][] = ['Operations', 'Billing', 'Insights']

export interface PageMeta {
  title: string
  sub: string
}

/** Form pages — they live inside the app, not in pop-up dialogs. */
const SUB_PAGES: { match: RegExp; title: string; sub: string }[] = [
  {
    match: /^\/purchase\/new$/,
    title: 'Record fabric purchase',
    sub: 'The quantity is received into the main godown straight away',
  },
  {
    match: /^\/purchase\/fabric-new$/,
    title: 'New fabric type',
    sub: 'Added to the fabric master with zero stock',
  },
  {
    match: /^\/jobwork\/new$/,
    title: 'Send fabric for job work',
    sub: 'Quantity leaves the godown the moment you dispatch',
  },
  {
    match: /^\/jobwork\/[^/]+\/receive$/,
    title: 'Receive from vendor',
    sub: 'Finished pieces are added to the main godown',
  },
  {
    match: /^\/stock\/new$/,
    title: 'New uniform item',
    sub: 'One item per garment per size, mapped to a school',
  },
  {
    match: /^\/stock\/[^/]+\/transfer$/,
    title: 'Transfer stock',
    sub: 'Move pieces from one counter to another',
  },
  {
    match: /^\/stock\/[^/]+\/adjust$/,
    title: 'Adjust stock',
    sub: 'Opening stock, damage, loss or a physical count correction',
  },
  {
    match: /^\/schools\/new$/,
    title: 'Add school tie-up',
    sub: 'The distribution model decides how bills are raised for this school',
  },
  {
    match: /^\/schools\/allocate$/,
    title: 'Allocate stock to a school',
    sub: 'Record what is set aside and which counter will sell it',
  },
  {
    match: /^\/settings\/locations\/new$/,
    title: 'Add billing location',
    sub: 'A new school camp counter, showroom or godown',
  },
]

export function navFor(pathname: string): PageMeta {
  const sub = SUB_PAGES.find((p) => p.match.test(pathname))
  if (sub) return { title: sub.title, sub: sub.sub }
  const exact = NAV.find((n) => n.path === pathname)
  if (exact) return { title: exact.title, sub: exact.sub }
  const partial = NAV.find((n) => n.path !== '/' && pathname.startsWith(n.path))
  return partial ? { title: partial.title, sub: partial.sub } : { title: NAV[0].title, sub: NAV[0].sub }
}
