import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { expansionById } from '../data'
import { useLang } from '../i18n'
import type { ExpansionId, Origin } from '../types'

export function ExpansionTag({ id, origin }: { id: ExpansionId; origin?: Origin }) {
  const { loc } = useLang()
  const { t } = useTranslation()
  const exp = expansionById[id]
  const title = origin ? `${loc(exp.name)} — ${t(`investigator.origin.${origin}`)}` : loc(exp.name)
  return (
    <span className={`exp-tag exp-${id}`} title={title}>
      {loc(exp.short)}
    </span>
  )
}

export function SearchBox({ value, onChange, autoFocus }: { value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  const { t } = useTranslation()
  return (
    <div className="search">
      <input
        type="search"
        value={value}
        placeholder={t('common.search')}
        onChange={(e) => onChange(e.target.value)}
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        autoFocus={autoFocus}
      />
    </div>
  )
}

export function BackButton() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <button className="back" onClick={() => navigate(-1)}>
      ← {t('common.back')}
    </button>
  )
}

export function Chip<T extends string>({ value, active, onClick, children }: { value: T; active: boolean; onClick: (v: T) => void; children: React.ReactNode }) {
  return (
    <button className={`chip${active ? ' active' : ''}`} onClick={() => onClick(value)}>
      {children}
    </button>
  )
}

export function UnverifiedNote({ show }: { show: boolean }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  if (!show || lang !== 'es') return null
  return <p className="note">⚠ {t('common.unverifiedEs')}</p>
}
