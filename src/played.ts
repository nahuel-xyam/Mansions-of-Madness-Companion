import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'mom.played'
const listeners = new Set<() => void>()

function load(): ReadonlySet<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return new Set(JSON.parse(raw) as string[])
  } catch {
    // corrupted storage: start with nothing played
  }
  return new Set()
}

let played = load()

function toggle(id: string) {
  const next = new Set(played)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  played = next
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Scenarios the user has marked as played, kept on this device. */
export function usePlayed() {
  const current = useSyncExternalStore(subscribe, () => played)
  return { played: current, toggle, isPlayed: (id: string) => current.has(id) }
}
