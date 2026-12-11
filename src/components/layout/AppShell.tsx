import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { cn } from '@/lib/utils'

function MobileScrollControls({ keyPath }: { keyPath: string }) {
  const [state, setState] = useState({ show: false, atTop: true, atBottom: false })

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - window.innerHeight > 120
      const y = window.scrollY
      const atTop = y <= 40
      const atBottom = y + window.innerHeight >= doc.scrollHeight - 40
      setState((prev) =>
        prev.show === scrollable && prev.atTop === atTop && prev.atBottom === atBottom
          ? prev
          : { show: scrollable, atTop, atBottom },
      )
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const ro = new ResizeObserver(update)
    ro.observe(document.body)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      ro.disconnect()
    }
  }, [keyPath])

  if (!state.show) return null

  return (
    <div
      className="no-print anim-pop fixed right-3 bottom-24 z-30 flex flex-col overflow-hidden rounded-full border border-ink-200/80 bg-white/92 shadow-float backdrop-blur-md lg:hidden"
      aria-label="Page scroll controls"
    >
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        disabled={state.atTop}
        aria-label="Scroll to top"
        title="Scroll to top"
        className={cn(
          'grid size-10 place-items-center text-ink-700 transition-all active:scale-90',
          state.atTop ? 'cursor-default opacity-30' : 'hover:bg-ink-50 hover:text-ink-900',
        )}
      >
        <ArrowUp className="size-4" />
      </button>
      <div className="mx-2 h-px bg-ink-100" />
      <button
        type="button"
        onClick={() =>
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })
        }
        disabled={state.atBottom}
        aria-label="Scroll to bottom"
        title="Scroll to bottom"
        className={cn(
          'grid size-10 place-items-center text-ink-700 transition-all active:scale-90',
          state.atBottom
            ? 'cursor-default opacity-30'
            : 'bg-gradient-to-b from-amber-50/70 to-orange-50/80 text-gold-600 hover:from-amber-100 hover:to-orange-100',
        )}
      >
        <ArrowDown className="size-4" />
      </button>
    </div>
  )
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('ruf-sidebar-collapsed') === '1'
    } catch {
      return false
    }
  })
  const { pathname } = useLocation()
  const navigate = useNavigate()

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('ruf-sidebar-collapsed', next ? '1' : '0')
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  // Close the mobile drawer and jump to top on every route change.
  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  // F2 anywhere opens billing — counter staff never need the mouse.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault()
        navigate('/billing')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
      <div className="flex min-h-screen">
        <Sidebar
          open={menuOpen}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
          onNavigate={() => setMenuOpen(false)}
        />

        {menuOpen ? (
          <div
            className="no-print anim-fade fixed inset-0 z-[35] bg-ink-950/60 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onMenu={() => setMenuOpen(true)} />
            <main key={pathname} className="anim-rise min-w-0 flex-1 px-4 pb-12 pt-4 sm:px-6 sm:pt-5">
              <Outlet />
            </main>
        </div>
        <MobileScrollControls keyPath={pathname} />
      </div>
      )
}
