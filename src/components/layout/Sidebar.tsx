import { NavLink } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Cloud, CloudOff, HardDrive } from 'lucide-react'
import { GROUPS, NAV } from '@/app/nav'
import { useStore } from '@/store/StoreContext'
import { unsyncedInvoices } from '@/store/selectors'
import { useOnline } from '@/lib/useOnline'
import { cn } from '@/lib/utils'

  export function Sidebar({
    open,
    collapsed,
    onToggleCollapse,
    onNavigate,
  }: {
    open: boolean
    collapsed: boolean
    onToggleCollapse: () => void
    onNavigate: () => void
  }) {
    const { data } = useStore()
    const online = useOnline()
    const pending = unsyncedInvoices(data).length

    return (
      <aside
        className={cn(
          'no-print fixed inset-y-0 left-0 z-40 flex flex-col bg-gradient-to-b from-[#171147] via-[#130e3b] to-[#0b0824] text-white',
          'border-r border-white/10 transition-[transform,width] duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          collapsed ? 'lg:w-[76px]' : 'w-[248px]',
          open ? 'translate-x-0 shadow-float' : '-translate-x-full',
        )}
      >
        {/* Brand */}
            <div
              className={cn(
                'flex items-center border-b border-white/10 py-3.5',
                collapsed ? 'justify-center px-2 lg:px-2' : 'justify-between gap-2 px-4',
              )}
            >
              <div className={cn('flex min-w-0 items-center gap-3', collapsed && 'lg:justify-center')}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 font-display text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(249,115,22,0.4)]">
                  RU
                </span>
                <div className={cn('min-w-0 leading-tight', collapsed && 'lg:hidden')}>
                  <p className="font-display text-[15px] font-semibold text-white">Redefine</p>
                  <p className="truncate text-[11px] tracking-wide text-ink-300">Uniforms &amp; Fabrics</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className={cn(
                  'hidden size-7 shrink-0 place-items-center rounded-lg text-ink-300 transition-colors hover:bg-white/10 hover:text-white lg:grid',
                  collapsed && 'lg:hidden',
                )}
              >
                <ChevronLeft className="size-4" />
              </button>
            </div>

            {collapsed ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="mx-auto mt-2 hidden size-8 place-items-center rounded-lg text-ink-300 transition-colors hover:bg-white/10 hover:text-white lg:grid"
              >
                <ChevronRight className="size-4" />
              </button>
            ) : null}

            {/* Nav */}
              <nav className="scroll-slim flex-1 overflow-y-auto px-2.5 py-2" aria-label="Main">
                {GROUPS.map((group) => (
                  <div key={group} className="mb-1">
                      <p
                        className={cn(
                          'px-2.5 pb-1.5 pt-3 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-300/70',
                          collapsed && 'lg:sr-only',
                        )}
                      >
                        {group}
                      </p>
                      {NAV.filter((n) => n.group === group).map((item) => (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={item.path === '/'}
                          onClick={onNavigate}
                          title={collapsed ? item.label : undefined}
                          className={({ isActive }) =>
                            cn(
                              'group relative mb-0.5 flex min-h-10 items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] font-medium transition-all duration-150',
                              collapsed && 'lg:justify-center lg:px-2',
                              isActive
                      ? 'bg-gradient-to-r from-ink-500/35 to-gold-400/15 text-white shadow-xs ring-1 ring-white/10'
                              : 'text-ink-200/85 hover:bg-white/[0.08] hover:text-white',
                  )
                }
              >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                      <span className="absolute -left-2.5 top-2 bottom-2 w-[3.5px] rounded-r-full bg-gold-400 shadow-[0_0_8px_rgba(245,158,11,0.7)]" />
                          )}
                          <item.icon
                            className={cn(
                              'size-[18px] shrink-0 transition-transform duration-150 group-hover:scale-105',
                              isActive ? 'text-gold-300' : 'opacity-80',
                            )}
                          />
                          <span className={cn('min-w-0 flex-1 truncate', collapsed && 'lg:hidden')}>
                            {item.label}
                          </span>
                          {item.hotkey ? (
                              <kbd
                                className={cn(
                                  'rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-ink-100',
                                  collapsed && 'lg:hidden',
                                )}
                              >
                                {item.hotkey}
                              </kbd>
                    ) : null}
                              {item.badge === 'sync' ? (
                                <span
                                  className={cn(
                                    'tnum min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10.5px] font-bold',
                                    pending > 0 ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-xs' : 'bg-white/10 text-ink-200',
                                    collapsed && 'lg:absolute lg:right-1.5 lg:top-1.5 lg:min-w-4 lg:px-1 lg:text-[9px]',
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
                  <div className={cn('border-t border-white/10 p-3', collapsed && 'lg:p-2')}>
                    <div
                      className={cn(
                        'flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-3 py-2.5 ring-1 ring-white/5',
                        collapsed && 'lg:justify-center lg:px-2',
                      )}
                      title={collapsed ? `${online ? 'Online' : 'Offline'} — ${data.meta.deviceName}` : undefined}
                    >
                      {online ? (
            <Cloud className="size-[18px] shrink-0 text-teal-400" />
                      ) : (
                        <CloudOff className="size-[18px] shrink-0 text-gold-400" />
                      )}
                        <div className={cn('min-w-0 leading-tight', collapsed && 'lg:hidden')}>
                          <p className="text-[12.5px] font-semibold text-white">
                            {online ? 'Online' : 'Working offline'}
                          </p>
                          <p className="truncate text-[11px] text-ink-300">{data.meta.deviceName}</p>
                        </div>
                      </div>
                        <p
                          className={cn(
                            'mt-2 flex items-start gap-1.5 px-1 text-[10.5px] leading-snug text-ink-300/80',
                            collapsed && 'lg:hidden',
                          )}
                        >
                          <HardDrive className="mt-px size-3 shrink-0" />
                          Bills save instantly on this device — internet is never required.
                        </p>
                    </div>
                  </aside>
                  )
}
