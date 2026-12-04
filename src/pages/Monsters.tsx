import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Chip, ExpansionTag, SearchBox } from '../components/bits'
import { useCollection } from '../collection'
import { monsterArt, monsters } from '../data'
import { useLang } from '../i18n'
import { matches } from '../lib/text'
import type { Monster, MonsterTrait } from '../types'
import { GameText } from '../components/GameText'

type SortKey = 'name' | 'awareness' | 'horror' | 'brawn'
const SORTS: SortKey[] = ['name', 'awareness', 'horror', 'brawn']
const TRAITS: MonsterTrait[] = ['aquatic', 'flying', 'phasing', 'unstoppable']

export function Monsters() {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('name')
  const [trait, setTrait] = useState<MonsterTrait | 'all'>('all')
  // ?open=<id> comes from the global search: open that monster and bring it into view.
  const [params] = useSearchParams()
  const [open, setOpen] = useState<string | null>(params.get('open'))
  useEffect(() => {
    const id = params.get('open')
    if (id) document.getElementById(`monster-${id}`)?.scrollIntoView({ block: 'center' })
  }, [params])

  const list = useMemo(
    () =>
      monsters
        .filter((m) => has(m.expansion))
        .filter((m) => trait === 'all' || m.traits.includes(trait))
        .filter((m) => matches(query, m.name.en, m.name.es))
        .sort((a, b) => (sort === 'name' ? loc(a.name).localeCompare(loc(b.name), lang) : b[sort] - a[sort] || loc(a.name).localeCompare(loc(b.name), lang))),
    [query, sort, trait, has, lang, loc],
  )

  return (
    <div className="page">
      <h2>{t('nav.monsters')}</h2>
      <SearchBox value={query} onChange={setQuery} />
      <div className="chips">
        {SORTS.map((s) => (
          <Chip key={s} value={s} active={sort === s} onClick={setSort}>{t(`monster.sort.${s}`)}</Chip>
        ))}
      </div>
      <div className="chips">
        <Chip value="all" active={trait === 'all'} onClick={setTrait}>{t('common.all')}</Chip>
        {TRAITS.map((tr) => (
          <Chip key={tr} value={tr} active={trait === tr} onClick={setTrait}>{t(`monster.traits.${tr}`)}</Chip>
        ))}
      </div>
      <div className="legend">
        <span className="stat-awareness">● {t('monster.awareness')}: {t('monster.awarenessHint')}</span>
        <span className="stat-horror">● {t('monster.horror')}: {t('monster.horrorHint')}</span>
        <span className="stat-brawn">● {t('monster.brawn')}: {t('monster.brawnHint')}</span>
      </div>
      <p className="count">{t('common.results', { count: list.length })}</p>
      {list.length === 0 && <p className="empty">{t('common.noResults')}</p>}
      <ul className="monster-list">
        {list.map((m) => (
          <MonsterRow key={m.id} m={m} open={open === m.id} onToggle={() => setOpen(open === m.id ? null : m.id)} />
        ))}
      </ul>
    </div>
  )
}

function MonsterRow({ m, open, onToggle }: { m: Monster; open: boolean; onToggle: () => void }) {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const art = monsterArt(m.id)
  const other = lang === 'es' ? m.name.en : m.name.es
  return (
    <li id={`monster-${m.id}`} className={`monster${open ? ' open' : ''}`}>
      <button className="monster-row" onClick={onToggle} aria-expanded={open}>
        {art ? <span className="thumb"><img src={art} alt="" loading="lazy" /></span> : <span className="thumb placeholder" aria-hidden>☠</span>}
        <span className="monster-name">
          <span>{loc(m.name)}</span>
          {other !== loc(m.name) && <small>{other}</small>}
        </span>
        <span className="stats3">
          <b className="stat-awareness" title={t('monster.awareness')}>{m.awareness}</b>
          <b className="stat-horror" title={t('monster.horror')}>{m.horror}</b>
          <b className="stat-brawn" title={t('monster.brawn')}>{m.brawn}</b>
        </span>
      </button>
      {open && (
        <div className="monster-detail">
          {art && <img src={art} alt={loc(m.name)} className="token" />}
          <dl className="statgrid">
            <div><dt className="stat-awareness">{t('monster.awareness')}</dt><dd>{m.awareness}</dd><small>{t('monster.awarenessHint')}</small></div>
            <div><dt className="stat-horror">{t('monster.horror')}</dt><dd>{m.horror}</dd><small>{t('monster.horrorHint')}</small></div>
            <div><dt className="stat-brawn">{t('monster.brawn')}</dt><dd>{m.brawn}</dd><small>{t('monster.brawnHint')}</small></div>
          </dl>
          {m.traits.map((tr) => (
            <p key={tr} className="trait"><b>{t(`monster.traits.${tr}`)}</b> — <GameText text={t(`monster.traitDesc.${tr}`)} /></p>
          ))}
          <ExpansionTag id={m.expansion} origin={m.origin} />
        </div>
      )}
    </li>
  )
}
