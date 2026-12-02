import { useSyncExternalStore } from 'react'
import { expansions } from './data'
import type { ExpansionId } from './types'

const STORAGE_KEY = 'mom.collection'
const listeners = new Set<() => void>()

function load(): ReadonlySet<ExpansionId> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return new Set(JSON.parse(raw) as ExpansionId[])
  } catch {
    // corrupted storage: fall back to everything enabled
  }
  return new Set(expansions.map((e) => e.id))
}

let owned = load()

function toggle(id: ExpansionId) {
  const next = new Set(owned)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  owned = next
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Products the user owns; content from other products is hidden. */
export function useCollection() {
  const current = useSyncExternalStore(subscribe, () => owned)
  return { owned: current, toggle, has: (id: ExpansionId) => current.has(id) }
}
