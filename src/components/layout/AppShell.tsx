import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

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
      </div>
      )
}
