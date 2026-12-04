import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Chip, ExpansionTag, SearchBox } from '../components/bits'
import { useCollection } from '../collection'
import { cardArt, cards, ruleAvailable, ruleById } from '../data'
import { useLang } from '../i18n'
import { matches } from '../lib/text'
import type { Card, CardKind, CardTrait } from '../types'
import { GameText } from '../components/GameText'

const KINDS: CardKind[] = ['common', 'unique', 'spell', 'condition']
const TRAITS: CardTrait[] = ['heavy', 'bladed', 'firearm', 'attackSpell', 'light']
const KIND_ICON: Record<CardKind, string> = { common: '⚒', unique: '✧', spell: '✴', condition: '◐' }

/** The rule that explains each kind of card. */
const KIND_RULE: Record<CardKind, string> = { common: 'possessions', unique: 'possessions', spell: 'spells', condition: 'conditions' }
/** Cards with a rule of their own. */
const CARD_RULE: Record<string, string> = { wounded: 'wounded', insane: 'insane', 'lost-in-time-and-space': 'lost-in-time-space', elixir: 'elixirs' }

export function Cards() {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  // The query lives in the URL so the global search can link here.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const setQuery = (q: string) => setParams(q ? { q } : {}, { replace: true })
  const [kind, setKind] = useState<CardKind | 'all'>('all')
  const [trait, setTrait] = useState<CardTrait | 'all'>('all')
  const [open, setOpen] = useState<string | null>(null)

  const list = useMemo(
    () =>
      cards
        .filter((c) => has(c.expansion))
        .filter((c) => kind === 'all' || c.kind === kind)
        .filter((c) => trait === 'all' || c.traits.includes(trait))
        .filter((c) => matches(query, c.name.en, c.name.es))
        .sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || loc(a.name).localeCompare(loc(b.name), lang)),
    [query, kind, trait, has, lang, loc],
  )

  const rule = kind !== 'all' ? ruleById[KIND_RULE[kind]] : undefined

  return (
    <div className="page">
      <h2>{t('nav.cards')}</h2>
      <SearchBox value={query} onChange={setQuery} />
      <div className="chips">
        <Chip value="all" active={kind === 'all'} onClick={setKind}>{t('common.all')}</Chip>
        {KINDS.map((k) => (
          <Chip key={k} value={k} active={kind === k} onClick={setKind}>{t(`card.kinds.${k}`)}</Chip>
        ))}
      </div>
      <div className="chips scroll">
        <Chip value="all" active={trait === 'all'} onClick={setTrait}>{t('card.anyTrait')}</Chip>
        {TRAITS.map((tr) => (
          <Chip key={tr} value={tr} active={trait === tr} onClick={setTrait}>{t(`card.traits.${tr}`)}</Chip>
        ))}
      </div>
      {rule && ruleAvailable(rule, has) && (
        <p className="hint">
          <Link to={`/rules/${rule.id}`}>{loc(rule.title)} →</Link>
        </p>
      )}
      <p className="count">{t('common.results', { count: list.length })}</p>
      {list.length === 0 && <p className="empty">{t('common.noResults')}</p>}
      <ul className="card-list">
        {list.map((c) => <CardRow key={c.id} c={c} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} />)}
      </ul>
      <p className="note-muted">{t('card.note')}</p>
    </div>
  )
}

function CardRow({ c, open, onToggle }: { c: Card; open: boolean; onToggle: () => void }) {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  const art = cardArt(c.id)
  const other = lang === 'es' ? c.name.en : c.name.es
  const rule = CARD_RULE[c.id] ? ruleById[CARD_RULE[c.id]] : undefined
  const showRule = rule && ruleAvailable(rule, has)
  const expandable = Boolean(c.text || showRule)
  const body = (
    <>
      {art ? <span className="thumb"><img src={art} alt="" loading="lazy" /></span> : <span className="thumb placeholder" aria-hidden>{KIND_ICON[c.kind]}</span>}
      <span className="card-name">
        <span>{loc(c.name)}</span>
        {other !== loc(c.name) && <small>{other}</small>}
        <span className="card-tags">
          <span className={`card-kind kind-${c.kind}`}>{t(`card.kind.${c.kind}`)}</span>
          {c.traits.map((tr) => <span key={tr} className="card-trait">{t(`card.traits.${tr}`)}</span>)}
        </span>
      </span>
      <ExpansionTag id={c.expansion} />
    </>
  )
  if (!expandable) return <li className="card-item"><div className="card-row">{body}</div></li>
  return (
    <li className={`card-item${open ? ' open' : ''}`}>
      <button className="card-row" onClick={onToggle} aria-expanded={open}>{body}</button>
      {open && (
        <div className="card-detail">
          {c.text && (
            <ul className="bullets">
              {c.text[lang].map((line, i) => <li key={i}><GameText text={line} /></li>)}
            </ul>
          )}
          {c.backMissing && <p className="hint">{t('card.backMissing')}</p>}
          {c.text && <p className="note">⚠ {t(c.source === 'card' ? 'card.fromCardText' : 'card.unofficialText')}</p>}
          {showRule && (
            <div className="chips">
              <Link to={`/rules/${rule.id}`} className="chip">{loc(rule.title)}</Link>
            </div>
          )}
        </div>
      )}
    </li>
  )
}
