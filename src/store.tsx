import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { seed } from './seed'
import type { AppState } from './types'

const KEY = 'leap-lab-state-v2'

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return structuredClone(seed)
    const parsed = JSON.parse(raw) as AppState
    return { ...structuredClone(seed), ...parsed, session: parsed.session ?? null }
  } catch {
    return structuredClone(seed)
  }
}

type Store = {
  state: AppState
  setState: (updater: (prev: AppState) => AppState) => void
  reset: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<AppState>(load)

  const setState = (updater: (prev: AppState) => AppState) => {
    setStateRaw((prev) => {
      const next = updater(prev)
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }

  const value = useMemo<Store>(
    () => ({
      state,
      setState,
      reset: () => {
        const next = structuredClone(seed)
        localStorage.setItem(KEY, JSON.stringify(next))
        setStateRaw(next)
      },
    }),
    [state],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('store missing')
  return ctx
}

export function nowText() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}
