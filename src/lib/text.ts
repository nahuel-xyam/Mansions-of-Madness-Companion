/** Lowercase and strip accents so "evasion" matches "evasión". */
export function normalize(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export function matches(query: string, ...fields: string[]): boolean {
  const q = normalize(query.trim())
  if (!q) return true
  const hay = normalize(fields.join(' '))
  return q.split(/\s+/).every((word) => hay.includes(word))
}
