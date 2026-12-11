import type { AppData } from '@/types'
import { seedData } from '@/lib/seed'

export const STORAGE_KEY = 'ruf_data_v1'

/**
 * The only persistence layer in the app: the browser's localStorage.
 * Swapping to an API later means rewriting just this file.
 */
export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedData()
    const parsed = JSON.parse(raw) as Partial<AppData>
    const base = seedData()
    // Shallow heal: a key added in a later version is filled from seed.
    return {
      ...base,
      ...parsed,
      meta: { ...base.meta, ...(parsed.meta ?? {}) },
    } as AppData
  } catch {
    return seedData()
  }
}

export function persist(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (err) {
    console.warn('[storage] write failed', err)
    return false
  }
}

export function clearStorage() {
  localStorage.removeItem(STORAGE_KEY)
}

/** Rough size of the saved file, shown in Settings. */
export function storageKB(): number {
  const raw = localStorage.getItem(STORAGE_KEY) ?? ''
  return Math.round((new Blob([raw]).size / 1024) * 10) / 10
}
