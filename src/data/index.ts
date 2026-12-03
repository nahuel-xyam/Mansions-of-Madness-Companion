import type { Expansion, ExpansionId, Investigator, Monster, Rule, Scenario } from '../types'
import expansionsJson from './expansions.json'
import investigatorsJson from './investigators.json'
import monstersJson from './monsters.json'
import rulesExpansionsJson from './rules-expansions.json'
import rulesJson from './rules.json'
import scenariosJson from './scenarios.json'

export const expansions = expansionsJson as Expansion[]
export const monsters = monstersJson as Monster[]
export const investigators = investigatorsJson as Investigator[]
export const rules = [...rulesJson, ...rulesExpansionsJson] as Rule[]
export const scenarios = scenariosJson as Scenario[]

export const expansionById = Object.fromEntries(expansions.map((e) => [e.id, e])) as Record<ExpansionId, Expansion>
/** A rule is shown if the user owns its expansion or any other product that uses it. */
export const ruleAvailable = (r: Rule, has: (id: ExpansionId) => boolean) => has(r.expansion) || (r.alsoIn ?? []).some(has)

export const ruleById = Object.fromEntries(rules.map((r) => [r.id, r])) as Record<string, Rule>

// Optional official art, generated locally by scripts/convert_steam_art.py
// (git-ignored, personal use). Whatever exists gets bundled; the rest is absent.
// Only the folders the app uses are globbed, so the raw dump in official/steam/ stays out of the build.
const artFiles = import.meta.glob<string>(
  [
    '../assets/official/investigators/*.webp',
    '../assets/official/monsters/*.webp',
    '../assets/official/scenarios/*.webp',
    '../assets/official/features/*.webp',
    '../assets/official/backgrounds/*.webp',
  ],
  { eager: true, query: '?url', import: 'default' },
)

function artFor(kind: 'investigators' | 'monsters' | 'scenarios', id: string): string | undefined {
  return artFiles[`../assets/official/${kind}/${id}.webp`]
}

export const investigatorArt = (id: string) => artFor('investigators', id)
export const monsterArt = (id: string) => artFor('monsters', id)
export const scenarioArt = (id: string) => artFor('scenarios', id)
/** The game's main-menu mansion scene, if generated locally. */
export const homeArt: string | undefined = artFiles['../assets/official/backgrounds/home.webp']

const RULE_ART_VARIANTS = ['indoor', 'outdoor', 'trapdoor-indoor', 'trapdoor-outdoor'] as const
export type RuleArtVariant = (typeof RULE_ART_VARIANTS)[number]
/** How a rule's map feature looks in the app: one image, or several captioned versions. */
export function ruleArt(id: string): { src: string; variant?: RuleArtVariant }[] {
  const base = `../assets/official/features/${id}`
  if (artFiles[`${base}.webp`]) return [{ src: artFiles[`${base}.webp`] }]
  return RULE_ART_VARIANTS.filter((v) => artFiles[`${base}-${v}.webp`]).map((v) => ({ src: artFiles[`${base}-${v}.webp`], variant: v }))
}
