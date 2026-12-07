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

export type RuleCategory = 'general' | 'turn' | 'actions' | 'tests' | 'monsters' | 'damage' | 'cards' | 'board' | 'app' | 'faq'

/** A paragraph, or a step with its sub-cases (nested as deep as the rulebook goes). */
export type DetailItem = string | { text: string; items: DetailItem[] }

/** Rulebooks a rule's full text comes from: Rules Reference, each expansion's rules sheet, Conversion Kit. */
export type SourceDoc = 'rr' | 'btt' | 'soa' | 'sot' | 'hj' | 'pots' | 'ck'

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
  /** Full rulebook text, same structure in both languages. Shown in the "detailed" view. */
  detail?: Record<Lang, DetailItem[]>
  /** Where the full text comes from, for settling disputes at the table. */
  sources?: { doc: SourceDoc; page: number }[]
  /** Rulebook topics folded into this entry (e.g. Pick Up and Drop in Possessions), for search. */
  aliases?: Localized[]
}

export interface Scenario {
  id: string
  name: Localized
  /** Paragraphs; may contain [i]…[/i] italics, as in the app's own text. */
  description: LocalizedList
  expansion: ExpansionId
  /** Sold in the app as a paid digital scenario; plays with the base game's components. */
  digital?: boolean
  /** 1–5, as rated in the app. */
  difficulty: number
  /** Expected play time in minutes: [min, max]. */
  minutes: [number, number]
  /** Texture name in the Steam app the cover came from. */
  cover: string
  esVerified: boolean
}

export type TurnPhase = 'investigator' | 'mythos'

/** One step of the turn guide: a reminder of what happens, in the order of the official quick reference. */
export interface TurnStep {
  id: string
  phase: TurnPhase
  title: Localized
  text: Localized
  related: string[]
}

export type CardKind = 'common' | 'unique' | 'spell' | 'condition'
/** The attack categories the app asks for when attacking, plus Light Source. */
export type CardTrait = 'heavy' | 'bladed' | 'firearm' | 'light' | 'attackSpell'

/** A Common Item, Unique Item, Spell or Condition: official names only (the app has no card text). */
export interface Card {
  id: string
  kind: CardKind
  name: Localized
  expansion: ExpansionId
  traits: CardTrait[]
  /** Texture name in the Steam app the icon came from. */
  image?: string
  /** Card text, from src/data/card-texts.json (unofficial transcription, not verified against the cards). */
  text?: LocalizedList
  /** Double-sided card: its back is hidden in the game until an effect says otherwise, so the app never shows it. */
  backMissing?: boolean
  /** Where the text comes from: a fan transcription (default) or a photo of the card. */
  source?: 'fan' | 'card'
}
