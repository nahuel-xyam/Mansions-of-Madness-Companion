export type Lang = 'en' | 'es'
export type Localized = Record<Lang, string>
export type LocalizedList = Record<Lang, string[]>

export type ExpansionId = 'core' | 'rn' | 'sm' | 'btt' | 'soa' | 'sot' | 'hj' | 'pots'
export type Origin = 'fa' | 'cotw'

export interface Expansion {
  id: ExpansionId
  kind: 'base' | 'conversion' | 'expansion'
  name: Localized
  short: Localized
}

export type MonsterTrait = 'aquatic' | 'flying' | 'phasing' | 'unstoppable'

export interface Monster {
  id: string
  name: Localized
  awareness: number
  horror: number
  brawn: number
  traits: MonsterTrait[]
  expansion: ExpansionId
  origin?: Origin
}

export const STATS = ['strength', 'agility', 'observation', 'lore', 'influence', 'will'] as const
export type Stat = (typeof STATS)[number]

export interface Investigator {
  id: string
  name: string
  title: Localized
  health: number
  sanity: number
  stats: Record<Stat, number>
  ability: Localized
  expansion: ExpansionId
  origin?: Origin
  esVerified: boolean
}

export type RuleCategory = 'turn' | 'actions' | 'tests' | 'monsters' | 'damage' | 'cards' | 'board' | 'faq'

export interface Rule {
  id: string
  category: RuleCategory
  expansion: ExpansionId
  /** Other products that also use this rule (e.g. moving tiles appear in several expansions). */
  alsoIn?: ExpansionId[]
  title: Localized
  summary: Localized
  body: LocalizedList
  related: string[]
}
