import { NavLink } from 'react-router-dom'
import { Cloud, CloudOff, HardDrive } from 'lucide-react'
import { GROUPS, NAV } from '@/app/nav'
import { useStore } from '@/store/StoreContext'
import { unsyncedInvoices } from '@/store/selectors'
import { useOnline } from '@/lib/useOnline'
import { cn } from '@/lib/utils'

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const { data } = useStore()
  const online = useOnline()
  const pending = unsyncedInvoices(data).length

  return (
    <aside
      className={cn(
        'no-print fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col bg-gradient-to-b from-ink-900 to-ink-950',
        'transition-transform duration-200 ease-out lg:static lg:translate-x-0',
        open ? 'translate-x-0 shadow-float' : '-translate-x-full',
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 font-display text-[15px] font-bold text-ink-900">
          RU
        </span>
        <div className="min-w-0 leading-tight">
          <p className="font-display text-[15px] font-semibold text-white">Redefine</p>
          <p className="truncate text-[11px] tracking-wide text-ink-300">Uniforms &amp; Fabrics</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="scroll-slim flex-1 overflow-y-auto px-2.5 py-3" aria-label="Main">
        {GROUPS.map((group) => (
          <div key={group} className="mb-1">
            <p className="px-2.5 pb-1.5 pt-3 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink-400">
              {group}
            </p>
            {NAV.filter((n) => n.group === group).map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group relative mb-0.5 flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors duration-150',
                    isActive
                      ? 'bg-gold-400/15 text-white'
                      : 'text-ink-200 hover:bg-white/[0.07] hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute -left-2.5 top-2 bottom-2 w-[3px] rounded-r-full bg-gold-400" />
                    )}
                    <item.icon
                      className={cn('size-[18px] shrink-0', isActive ? 'text-gold-300' : 'opacity-80')}
                    />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.hotkey ? (
                      <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-ink-200">
                        {item.hotkey}
                      </kbd>
                    ) : null}
                    {item.badge === 'sync' ? (
                      <span
                        className={cn(
                          'tnum min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10.5px] font-bold',
                          pending > 0 ? 'bg-gold-400 text-ink-900' : 'bg-white/10 text-ink-300',
                        )}
                      >
                        {pending}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Status foot */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-3 py-2.5">
          {online ? (
            <Cloud className="size-[18px] shrink-0 text-emerald-400" />
          ) : (
            <CloudOff className="size-[18px] shrink-0 text-gold-400" />
          )}
          <div className="min-w-0 leading-tight">
            <p className="text-[12.5px] font-semibold text-white">
              {online ? 'Online' : 'Working offline'}
            </p>
            <p className="truncate text-[11px] text-ink-300">{data.meta.deviceName}</p>
          </div>
        </div>
        <p className="mt-2.5 flex items-start gap-1.5 px-1 text-[10.5px] leading-snug text-ink-400">
          <HardDrive className="mt-px size-3 shrink-0" />
          Bills save instantly on this device — internet is never required.
        </p>
      </div>
    </aside>
  )
}
