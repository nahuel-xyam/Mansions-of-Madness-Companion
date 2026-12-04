import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLang } from '../i18n'
import { atLeast, expected, successDistribution } from '../lib/dice'
import { GameText } from '../components/GameText'

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="stepper">
      <span className="stepper-label">{label}</span>
      <div className="stepper-ctrl">
        <button onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="−">−</button>
        <output>{value}</output>
        <button onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="+">+</button>
      </div>
    </div>
  )
}

/**
 * Percentage to show. A test can always fail (or always succeed by luck), so anything that is
 * not exactly 0 or 1 never shows as 0 % or 100 %: near the ends it keeps two decimals and is
 * clamped to 0.01–99.99.
 */
function percent(p: number): number {
  if (p <= 0 || p >= 1) return Math.round(p * 100)
  const x = p * 100
  if (x >= 99) return Math.min(99.99, Math.floor(x * 100) / 100)
  if (x < 1) return Math.max(0.01, Math.ceil(x * 100) / 100)
  return x < 10 ? Math.round(x * 10) / 10 : Math.round(x)
}

export function Dice() {
  const { t } = useTranslation()
  const { lang } = useLang()
  const [dice, setDice] = useState(4)
  const [clues, setClues] = useState(0)

  const dist = useMemo(() => successDistribution(dice, clues), [dice, clues])
  const cumulative = atLeast(dist)
  const pct = (p: number) => {
    const x = percent(p)
    const digits = x > 0 && x < 100 && (x < 1 || x >= 99) ? 2 : x < 10 && x > 0 ? 1 : 0
    return `${x.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits })} %`
  }

  return (
    <div className="page dice">
      <h2>{t('dice.title')}</h2>
      <p className="lead"><GameText text={t('dice.intro')} /></p>
      <div className="steppers">
        <Stepper label={t('dice.dicePool')} value={dice} min={1} max={10} onChange={setDice} />
        <Stepper label={t('dice.clues')} value={clues} min={0} max={10} onChange={setClues} />
      </div>
      <h3>{t('dice.chanceAtLeast')}</h3>
      <ul className="odds">
        {cumulative.slice(1).map((p, i) => (
          <li key={i}>
            <span className="odds-k"><GameText text={t('dice.atLeast', { count: i + 1 })} /></span>
            <span className="odds-bar"><span style={{ width: `${p * 100}%` }} /></span>
            <span className="odds-p">{pct(p)}</span>
          </li>
        ))}
      </ul>
      <p className="count"><GameText text={t('dice.expected', { value: expected(dist).toLocaleString(lang, { maximumFractionDigits: 2 }) })} /></p>
    </div>
  )
}
