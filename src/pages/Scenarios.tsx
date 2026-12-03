import { Fragment, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BackButton, Chip, ExpansionTag, SearchBox, UnverifiedNote } from '../components/bits'
import { useCollection } from '../collection'
import { scenarioArt, scenarios } from '../data'
import { useLang } from '../i18n'
import { matches } from '../lib/text'
import { usePlayed } from '../played'
import type { Scenario } from '../types'

type SortKey = 'order' | 'name' | 'difficulty' | 'duration'
const SORTS: SortKey[] = ['order', 'name', 'difficulty', 'duration']
type PlayedFilter = 'all' | 'unplayed' | 'played'
const PLAYED_FILTERS: PlayedFilter[] = ['all', 'unplayed', 'played']
const order = new Map(scenarios.map((s, i) => [s.id, i]))

export function Scenarios() {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('order')
  const [shown, setShown] = useState<PlayedFilter>('all')
  const { played, isPlayed, toggle } = usePlayed()

  const list = useMemo(() => {
    const byName = (a: Scenario, b: Scenario) => loc(a.name).localeCompare(loc(b.name), lang)
    const cmp: Record<SortKey, (a: Scenario, b: Scenario) => number> = {
      order: (a, b) => order.get(a.id)! - order.get(b.id)!,
      name: byName,
      difficulty: (a, b) => b.difficulty - a.difficulty || byName(a, b),
      duration: (a, b) => a.minutes[0] - b.minutes[0] || a.minutes[1] - b.minutes[1] || byName(a, b),
    }
    return scenarios
      .filter((s) => has(s.expansion))
      .filter((s) => shown === 'all' || (shown === 'played') === played.has(s.id))
      .filter((s) => matches(query, s.name.en, s.name.es))
      .sort(cmp[sort])
  }, [query, sort, shown, played, has, lang, loc])
  const owned = scenarios.filter((s) => has(s.expansion))
  const playedCount = owned.filter((s) => played.has(s.id)).length

  return (
    <div className="page">
      <h2>{t('nav.scenarios')}</h2>
      <SearchBox value={query} onChange={setQuery} />
      <div className="chips">
        {SORTS.map((s) => (
          <Chip key={s} value={s} active={sort === s} onClick={setSort}>{t(`scenario.sort.${s}`)}</Chip>
        ))}
      </div>
      <div className="chips">
        {PLAYED_FILTERS.map((f) => (
          <Chip key={f} value={f} active={shown === f} onClick={setShown}>{f === 'all' ? t('common.all') : t(`scenario.${f}`)}</Chip>
        ))}
      </div>
      <p className="count">
        {t('common.results', { count: list.length })} · {t('scenario.playedCount', { played: playedCount, total: owned.length })}
      </p>
      {list.length === 0 && <p className="empty">{t('common.noResults')}</p>}
      <ul className="scen-list">
        {list.map((s) => {
          const art = scenarioArt(s.id)
          const other = lang === 'es' ? s.name.en : s.name.es
          return (
            <li key={s.id} className={`scen-item${isPlayed(s.id) ? ' is-played' : ''}`}>
              <Link to={`/scenarios/${s.id}`} className="scen-row">
                {art ? <img src={art} alt="" className="cover-sm" loading="lazy" /> : <span className="cover-sm placeholder" aria-hidden>❖</span>}
                <span className="scen-main">
                  <span className="scen-name">{loc(s.name)}</span>
                  {other !== loc(s.name) && <small className="scen-other">{other}</small>}
                  <span className="scen-meta">
                    <Difficulty value={s.difficulty} />
                    <span>⧗ {t('scenario.minutes', { min: s.minutes[0], max: s.minutes[1] })}</span>
                  </span>
                  <span className="tags">
                    <ExpansionTag id={s.expansion} />
                    {s.digital && <DigitalTag />}
                  </span>
                </span>
              </Link>
              <PlayedToggle id={s.id} played={isPlayed(s.id)} onToggle={toggle} name={loc(s.name)} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function ScenarioDetail() {
  const { id = '' } = useParams()
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { isPlayed, toggle } = usePlayed()
  const s = scenarios.find((x) => x.id === id)
  if (!s) return <div className="page"><BackButton /><p className="empty">{t('common.noResults')}</p></div>
  const art = scenarioArt(s.id)
  const other = lang === 'es' ? s.name.en : s.name.es

  return (
    <article className="page scen-detail">
      <BackButton />
      <div className="scen-card">
        {art ? <img src={art} alt={loc(s.name)} className="cover" /> : <div className="cover placeholder" aria-hidden>❖</div>}
        <div>
          <h2>{loc(s.name)}</h2>
          {other !== loc(s.name) && <p className="scen-other">{other}</p>}
          <dl className="scen-facts">
            <div><dt>{t('scenario.difficulty')}</dt><dd><Difficulty value={s.difficulty} /></dd></div>
            <div><dt>{t('scenario.duration')}</dt><dd>{t('scenario.minutes', { min: s.minutes[0], max: s.minutes[1] })}</dd></div>
          </dl>
          <span className="tags">
            <ExpansionTag id={s.expansion} />
            {s.digital && <DigitalTag />}
          </span>
          <label className="played-check">
            <input type="checkbox" checked={isPlayed(s.id)} onChange={() => toggle(s.id)} />
            {t('scenario.markPlayed')}
          </label>
        </div>
      </div>
      <section className="scen-blurb">
        {s.description[lang].map((p, i) => <p key={i}><Italics text={p} /></p>)}
        <UnverifiedNote show={!s.esVerified} />
      </section>
      {s.digital && <p className="note">{t('scenario.digitalHint')}</p>}
    </article>
  )
}

function Difficulty({ value }: { value: number }) {
  const { t } = useTranslation()
  return (
    <span className="difficulty" title={`${t('scenario.difficulty')}: ${value}/5`} aria-label={`${t('scenario.difficulty')}: ${value}/5`}>
      {'★'.repeat(value)}<span className="off">{'★'.repeat(5 - value)}</span>
    </span>
  )
}

function PlayedToggle({ id, played, onToggle, name }: { id: string; played: boolean; onToggle: (id: string) => void; name: string }) {
  const { t } = useTranslation()
  return (
    <button
      className={`played-toggle${played ? ' on' : ''}`}
      onClick={() => onToggle(id)}
      aria-pressed={played}
      aria-label={`${t('scenario.markPlayed')}: ${name}`}
      title={t('scenario.markPlayed')}
    >
      {played ? '✓' : ''}
    </button>
  )
}

function DigitalTag() {
  const { t } = useTranslation()
  return <span className="exp-tag digital" title={t('scenario.digitalHint')}>{t('scenario.digital')}</span>
}

/** Renders the app's [i]…[/i] markup as italics. */
function Italics({ text }: { text: string }) {
  return text.split(/\[i\]|\[\/i\]/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))
}
