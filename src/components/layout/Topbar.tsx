import { Link, useLocation } from 'react-router-dom'
import { Menu, Plus, Store, Warehouse, Tent } from 'lucide-react'
import { navFor } from '@/app/nav'
import { useStore } from '@/store/StoreContext'
import { buttonClass } from '@/components/ui/Button'
import type { LocationKind } from '@/types'

const KIND_ICON: Record<LocationKind, typeof Store> = {
  godown: Warehouse,
  showroom: Store,
  camp: Tent,
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation()
  const meta = navFor(pathname)
  const { data, actions } = useStore()
  const active = data.locations.find((l) => l.id === data.meta.activeLocation) ?? data.locations[0]
  const KindIcon = KIND_ICON[active?.kind ?? 'showroom']

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="grid size-10 shrink-0 place-items-center rounded-lg text-ink-700 transition-colors hover:bg-slate-100 lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <div className="min-w-[10rem] flex-1">
          <h1 className="text-[19px] font-semibold leading-tight text-ink-900">{meta.title}</h1>
          <p className="mt-0.5 text-[12.5px] text-slate-500">{meta.sub}</p>
        </div>

        <div className="flex flex-1 items-end justify-end gap-2.5 sm:flex-none">
          <div className="min-w-0 flex-1 sm:w-[230px] sm:flex-none">
            <label
              htmlFor="activeLocation"
              className="mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-500"
            >
              Billing from
            </label>
            <div className="relative">
              <KindIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500" />
              <select
                id="activeLocation"
                value={data.meta.activeLocation}
                onChange={(e) => actions.setActiveLocation(e.target.value)}
                className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-9 text-[13.5px] font-medium text-ink-900 transition-colors hover:border-slate-300 focus:border-ink-500 focus:outline-2 focus:outline-offset-1 focus:outline-ink-500/60"
              >
                {data.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 fill-slate-400"
              >
                <path d="M7 10l5 5 5-5z" />
              </svg>
            </div>
          </div>

          <Link to="/billing" className={buttonClass('gold', 'md')}>
            <Plus className="size-4" />
            New Bill
          </Link>
        </div>
      </div>
    </header>
  )
}
