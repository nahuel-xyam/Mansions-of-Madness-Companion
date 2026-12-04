/** An icon marker in game text, e.g. "Éxitos {success}". The capture group is the icon name. */
export const TOKEN = /\{(success|investigation|action|strength|agility|observation|lore|influence|will)\}/

/** The text without icon markers, for searching and plain-text uses. */
export function plain(s: string): string {
  return s.replace(new RegExp(` ?${TOKEN.source}`, 'g'), '')
}

/** Lowercase and strip accents so "evasion" matches "evasión". */
export function normalize(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export function matches(query: string, ...fields: string[]): boolean {
  const q = normalize(query.trim())
  if (!q) return true
  const hay = normalize(plain(fields.join(' ')))
  return q.split(/\s+/).every((word) => hay.includes(word))
}
