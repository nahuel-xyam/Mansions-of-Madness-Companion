import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLang } from '../i18n'
import { atLeast, expected, successDistribution } from '../lib/dice'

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

export function Dice() {
  const { t } = useTranslation()
  const { lang } = useLang()
  const [dice, setDice] = useState(4)
  const [clues, setClues] = useState(0)

  const dist = useMemo(() => successDistribution(dice, clues), [dice, clues])
  const cumulative = atLeast(dist)
  const pct = (p: number) => `${(p * 100).toLocaleString(lang, { maximumFractionDigits: p < 0.1 ? 1 : 0 })} %`

  return (
    <div className="page dice">
      <h2>{t('dice.title')}</h2>
      <p className="lead">{t('dice.intro')}</p>
      <div className="steppers">
        <Stepper label={t('dice.dicePool')} value={dice} min={1} max={10} onChange={setDice} />
        <Stepper label={t('dice.clues')} value={clues} min={0} max={10} onChange={setClues} />
      </div>
      <h3>{t('dice.chanceAtLeast')}</h3>
      <ul className="odds">
        {cumulative.slice(1).map((p, i) => (
          <li key={i}>
            <span className="odds-k">{t('dice.atLeast', { count: i + 1 })}</span>
            <span className="odds-bar"><span style={{ width: `${p * 100}%` }} /></span>
            <span className="odds-p">{pct(p)}</span>
          </li>
        ))}
      </ul>
      <p className="count">{t('dice.expected', { value: expected(dist).toLocaleString(lang, { maximumFractionDigits: 2 }) })}</p>
    </div>
  )
}
