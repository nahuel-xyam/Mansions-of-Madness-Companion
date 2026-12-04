import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BackButton, Chip, ExpansionTag, SearchBox, UnverifiedNote } from '../components/bits'
import { useCollection } from '../collection'
import { investigatorArt, investigators } from '../data'
import { useLang } from '../i18n'
import { matches } from '../lib/text'
import { STATS, type Stat } from '../types'
import { GameIcon, GameText } from '../components/GameText'

type SortKey = 'name' | 'health' | 'sanity' | Stat

export function Investigators() {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('name')

  const list = useMemo(() => {
    const value = (i: (typeof investigators)[number]) =>
      sort === 'health' ? i.health : sort === 'sanity' ? i.sanity : sort === 'name' ? 0 : i.stats[sort]
    return investigators
      .filter((i) => has(i.expansion))
      .filter((i) => matches(query, i.name, i.title.en, i.title.es, i.ability[lang]))
      .sort((a, b) => value(b) - value(a) || a.name.replace(/"/g, '').localeCompare(b.name.replace(/"/g, '')))
  }, [query, sort, has, lang])

  const sorts: SortKey[] = ['name', 'health', 'sanity', ...STATS]

  return (
    <div className="page">
      <h2>{t('nav.investigators')}</h2>
      <SearchBox value={query} onChange={setQuery} />
      <div className="chips scroll">
        {sorts.map((s) => (
          <Chip key={s} value={s} active={sort === s} onClick={setSort}>
            {s === 'name' ? t('monster.sort.name') : s === 'health' || s === 'sanity' ? t(`investigator.${s}`) : <><GameIcon name={s} /> {t(`investigator.stats.${s}`)}</>}
          </Chip>
        ))}
      </div>
      <p className="count">{t('common.results', { count: list.length })}</p>
      {list.length === 0 && <p className="empty">{t('common.noResults')}</p>}
      <ul className="inv-list">
        {list.map((i) => {
          const art = investigatorArt(i.id)
          return (
            <li key={i.id}>
              <Link to={`/investigators/${i.id}`} className="inv-row">
                {art ? <img src={art} alt="" className="portrait-sm" loading="lazy" /> : <span className="portrait-sm placeholder" aria-hidden>⚲</span>}
                <span className="inv-main">
                  <span className="inv-name">{i.name}</span>
                  <span className="inv-title">{loc(i.title)}</span>
                  <span className="inv-stats">
                    <span className="hp">♥ {i.health}</span>
                    <span className="san">✦ {i.sanity}</span>
                    {STATS.map((s) => (
                      <span key={s} className={sort === s ? 'hl' : ''} title={t(`investigator.stats.${s}`)}><GameIcon name={s} label={t(`investigator.stats.${s}`)} /> {i.stats[s]}</span>
                    ))}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function InvestigatorDetail() {
  const { id = '' } = useParams()
  const { t } = useTranslation()
  const { loc } = useLang()
  const inv = investigators.find((i) => i.id === id)
  if (!inv) return <div className="page"><BackButton /><p className="empty">{t('common.noResults')}</p></div>
  const art = investigatorArt(inv.id)

  return (
    <article className="page inv-detail">
      <BackButton />
      <div className="inv-card">
        {art ? <img src={art} alt={inv.name} className="portrait" /> : <div className="portrait placeholder" aria-hidden>⚲</div>}
        <div>
          <h2>{inv.name}</h2>
          <p className="inv-title">{loc(inv.title)}</p>
          <div className="hpsan">
            <span className="hp">♥ {t('investigator.health')} <b>{inv.health}</b></span>
            <span className="san">✦ {t('investigator.sanity')} <b>{inv.sanity}</b></span>
          </div>
          <ExpansionTag id={inv.expansion} origin={inv.origin} />
        </div>
      </div>
      <section className="ability">
        <h3>{t('investigator.ability')}</h3>
        <p><GameText text={loc(inv.ability)} /></p>
        <UnverifiedNote show={!inv.esVerified} />
      </section>
      <dl className="skills">
        {STATS.map((s) => (
          <div key={s}>
            <dt><GameIcon name={s} /> {t(`investigator.stats.${s}`)}</dt>
            <dd>
              <span className="pips" aria-hidden>{'●'.repeat(inv.stats[s])}{'○'.repeat(5 - inv.stats[s])}</span>
              <b>{inv.stats[s]}</b>
            </dd>
          </div>
        ))}
      </dl>
    </article>
  )
}
