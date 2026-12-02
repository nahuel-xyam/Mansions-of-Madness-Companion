import type { Expansion, ExpansionId, Investigator, Monster, Rule } from '../types'
import expansionsJson from './expansions.json'
import investigatorsJson from './investigators.json'
import monstersJson from './monsters.json'
import rulesJson from './rules.json'

export const expansions = expansionsJson as Expansion[]
export const monsters = monstersJson as Monster[]
export const investigators = investigatorsJson as Investigator[]
export const rules = rulesJson as Rule[]

export const expansionById = Object.fromEntries(expansions.map((e) => [e.id, e])) as Record<ExpansionId, Expansion>
export const ruleById = Object.fromEntries(rules.map((r) => [r.id, r])) as Record<string, Rule>

// Optional official art, cropped locally by scripts/extract_official_art.py
// (git-ignored, personal use). Whatever exists gets bundled; the rest is absent.
const artFiles = import.meta.glob<string>('../assets/official/**/*.webp', { eager: true, query: '?url', import: 'default' })

function artFor(kind: 'investigators' | 'monsters', id: string): string | undefined {
  return artFiles[`../assets/official/${kind}/${id}.webp`]
}

export const investigatorArt = (id: string) => artFor('investigators', id)
export const monsterArt = (id: string) => artFor('monsters', id)
