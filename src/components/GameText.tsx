import success from '../assets/official/icons/success.svg?raw'
import investigation from '../assets/official/icons/investigation.svg?raw'
import action from '../assets/official/icons/action.svg?raw'
import strength from '../assets/official/icons/strength.svg?raw'
import agility from '../assets/official/icons/agility.svg?raw'
import observation from '../assets/official/icons/observation.svg?raw'
import lore from '../assets/official/icons/lore.svg?raw'
import influence from '../assets/official/icons/influence.svg?raw'
import will from '../assets/official/icons/will.svg?raw'
import { TOKEN } from '../lib/text'

/** The game's text icons (© Fantasy Flight Games), drawn in the current text color. */
const ICONS: Record<string, string> = { success, investigation, action, strength, agility, observation, lore, influence, will }

export function GameIcon({ name, label }: { name: string; label?: string }) {
  const svg = ICONS[name]
  if (!svg) return null
  return (
    <span
      className={`game-icon gi-${name}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

/** Text with {success}, {investigation}, {action} or attribute markers drawn as the game's icons. */
export function GameText({ text }: { text: string }) {
  const parts = text.split(TOKEN)
  if (parts.length === 1) return <>{text}</>
  // split() with a capture group alternates text and icon names
  return <>{parts.map((p, i) => (i % 2 ? <GameIcon key={i} name={p} /> : p))}</>
}
