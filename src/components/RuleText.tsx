import type { DetailItem } from '../types'
import { GameText } from './GameText'

/** The full text of a rule: paragraphs, and steps with their nested sub-cases. */
export function RuleText({ items }: { items: DetailItem[] }) {
  return (
    <ul className="detail-list">
      {items.map((item, i) =>
        typeof item === 'string' ? (
          <li key={i}><GameText text={item} /></li>
        ) : (
          <li key={i}>
            <GameText text={item.text} />
            <RuleText items={item.items} />
          </li>
        ),
      )}
    </ul>
  )
}
