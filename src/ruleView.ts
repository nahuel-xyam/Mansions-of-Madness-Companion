import { useSyncExternalStore } from 'react'

/** How rules are shown: the quick summary or the full rulebook text. Remembered between visits. */
export type RuleView = 'summary' | 'detail'

const STORAGE_KEY = 'mom.ruleView'
const listeners = new Set<() => void>()

let view: RuleView = localStorage.getItem(STORAGE_KEY) === 'detail' ? 'detail' : 'summary'

function setView(next: RuleView) {
  view = next
  localStorage.setItem(STORAGE_KEY, next)
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useRuleView() {
  const current = useSyncExternalStore(subscribe, () => view)
  return { view: current, setView }
}
