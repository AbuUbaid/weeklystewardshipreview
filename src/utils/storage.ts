import type { AppStore } from '../types/stewardship'

export const STORAGE_KEY = 'coachtaf.stewardship.v1'

export function loadStore(): AppStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppStore
      return {
        weeks: parsed.weeks || {},
        current: parsed.current || null,
        step: parsed.step ?? 0,
        mode: parsed.mode || 'checklist',
      }
    }
  } catch (e) {
    // ignore
  }
  return { weeks: {}, current: null, step: 0, mode: 'checklist' }
}

export function saveStore(store: AppStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch (e) {
    // ignore storage errors
  }
}
