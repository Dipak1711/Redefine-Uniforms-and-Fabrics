import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { cn, uid } from '@/lib/utils'

type Tone = 'ok' | 'err' | 'info'
interface Toast {
  id: string
  msg: string
  tone: Tone
}

const ToastCtx = createContext<{ push: (msg: string, tone?: Tone) => void } | null>(null)

const STYLE: Record<Tone, string> = {
  ok: 'bg-emerald-600 text-white',
  err: 'bg-rose-600 text-white',
  info: 'bg-ink-800 text-white',
}

const ICON: Record<Tone, ReactNode> = {
  ok: <CheckCircle2 className="size-[17px]" />,
  err: <AlertTriangle className="size-[17px]" />,
  info: <Info className="size-[17px]" />,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([])

  const push = useCallback((msg: string, tone: Tone = 'info') => {
    const t: Toast = { id: uid('t'), msg, tone }
    setList((prev) => [...prev.slice(-3), t])
    window.setTimeout(() => {
      setList((prev) => prev.filter((x) => x.id !== t.id))
    }, 3200)
  }, [])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="no-print pointer-events-none fixed inset-x-3 bottom-[5.25rem] z-[60] flex flex-col items-stretch gap-2.5 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:items-end">
        {list.map((t) => (
          <div
            key={t.id}
            className={cn(
              'anim-rise pointer-events-auto flex max-w-[22rem] items-center gap-2.5 rounded-xl px-4 py-3 text-[13px] font-medium shadow-float',
              STYLE[t.tone],
            )}
          >
            {ICON[t.tone]}
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx.push
}
