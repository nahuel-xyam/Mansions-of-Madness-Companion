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

/**
 * How well a query matches a name, for sorting results: 0 is the exact name, then names that start
 * with it, names with a word that starts with it, names that contain it, names with every query word;
 * 5 means the name doesn't match (the hit came from other text). The best of the given names counts.
 */
export function titleRank(query: string, ...names: string[]): number {
  const q = normalize(query.trim()).replace(/\s+/g, ' ')
  if (!q) return 0
  const words = q.split(' ')
  return Math.min(
    5,
    ...names.map((name) => {
      const n = normalize(plain(name)).replace(/["“”]/g, '')
      if (n === q) return 0
      if (n.startsWith(q)) return 1
      if (` ${n}`.includes(` ${q}`)) return 2
      if (n.includes(q)) return 3
      if (words.every((w) => n.includes(w))) return 4
      return 5
    }),
  )
}
