import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { Menu, Moon, Plus, Store, Sun, Warehouse, Tent } from 'lucide-react'
import { navFor } from '@/app/nav'
import { useStore } from '@/store/StoreContext'
import { buttonClass } from '@/components/ui/Button'
import type { LocationKind } from '@/types'

const KIND_ICON: Record<LocationKind, typeof Store> = {
  godown: Warehouse,
  showroom: Store,
  camp: Tent,
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('ruf-theme', next ? 'dark' : 'light')
    } catch {
      /* storage unavailable — theme just won't persist */
    }
    setDark(next)
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200/90 bg-slate-50/70 text-ink-600 transition-colors hover:border-ink-300 hover:bg-ink-50"
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  )
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation()
  const meta = navFor(pathname)
  const { data, actions } = useStore()
  const active = data.locations.find((l) => l.id === data.meta.activeLocation) ?? data.locations[0]
  const KindIcon = KIND_ICON[active?.kind ?? 'showroom']

  return (
        <header className="no-print z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur sm:sticky sm:top-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-2.5 sm:gap-x-4 sm:px-6">
            <button
              type="button"
              onClick={onMenu}
              aria-label="Open menu"
              className="grid size-10 shrink-0 place-items-center rounded-xl text-ink-700 transition-colors hover:bg-ink-50 lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            <div className="min-w-0 flex-1 sm:min-w-[10rem]">
                <h1 className="truncate text-[17px] font-semibold leading-tight text-ink-900 sm:text-[18.5px]">
                  {meta.title}
                </h1>
                <p className="mt-0.5 hidden text-[12px] text-slate-500 sm:block">{meta.sub}</p>
            </div>

            <div className="flex w-full items-end justify-end gap-2.5 sm:w-auto sm:flex-none">
                <div className="min-w-0 flex-1 sm:w-[235px] sm:flex-none">
                  <label
                    htmlFor="activeLocation"
                    className="mb-0.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500"
                  >
                    Billing from
                  </label>
                  <div className="relative">
                    <KindIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500" />
                    <select
                      id="activeLocation"
                      value={data.meta.activeLocation}
                      onChange={(e) => actions.setActiveLocation(e.target.value)}
                      className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200/90 bg-slate-50/70 pl-9 pr-8 text-[13px] font-semibold text-ink-900 transition-all hover:border-ink-300 hover:bg-white focus:border-ink-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-ink-500/15"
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

                <ThemeToggle />

                {pathname !== '/billing' ? (
                  <Link to="/billing" className={buttonClass('gold', 'md')}>
                    <Plus className="size-4" />
                    <span className="hidden min-[400px]:inline">New Bill</span>
                    <span className="min-[400px]:hidden">Bill</span>
                    <kbd className="hidden rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold text-white md:inline">
                      F2
                    </kbd>
                  </Link>
                ) : null}
              </div>
            </div>
        </header>
        )
}
