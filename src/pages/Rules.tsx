import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BackButton, Chip, ExpansionTag, SearchBox } from '../components/bits'
import { useCollection } from '../collection'
import { ruleArt, ruleAvailable, ruleById, rules } from '../data'
import { useLang } from '../i18n'
import { matches } from '../lib/text'
import type { RuleCategory } from '../types'
import { GameText } from '../components/GameText'

const CATEGORIES: RuleCategory[] = ['turn', 'actions', 'tests', 'monsters', 'damage', 'cards', 'board', 'faq']

export function Rules() {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<RuleCategory | 'all'>('all')

  const list = useMemo(() => {
    const other = lang === 'es' ? 'en' : 'es'
    return rules
      .filter((r) => ruleAvailable(r, has))
      .filter((r) => category === 'all' || r.category === category)
      // Search both languages, so English terms work in Spanish mode and vice versa.
      .filter((r) => matches(query, r.title[lang], r.summary[lang], ...r.body[lang], r.title[other]))
      .sort((a, b) => loc(a.title).localeCompare(loc(b.title), lang))
  }, [query, category, lang, has, loc])

  return (
    <div className="page">
      <h2>{t('nav.rules')}</h2>
      <SearchBox value={query} onChange={setQuery} />
      <div className="chips">
        <Chip value="all" active={category === 'all'} onClick={setCategory}>{t('common.all')}</Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c} value={c} active={category === c} onClick={setCategory}>{t(`categories.${c}`)}</Chip>
        ))}
      </div>
      <p className="count">{t('common.results', { count: list.length })}</p>
      {list.length === 0 && <p className="empty">{t('common.noResults')}</p>}
      <ul className="rule-list">
        {list.map((r) => (
          <li key={r.id}>
            <Link to={`/rules/${r.id}`} className="rule-row">
              <span className="rule-title">
                {loc(r.title)}
                {r.expansion !== 'core' && <ExpansionTag id={r.expansion} />}
              </span>
              <span className="rule-summary"><GameText text={loc(r.summary)} /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RuleDetail() {
  const { id = '' } = useParams()
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  const rule = ruleById[id]
  if (!rule) return <div className="page"><BackButton /><p className="empty">{t('common.noResults')}</p></div>
  const art = ruleArt(rule.id)

  return (
    <article className="page rule-detail">
      <BackButton />
      <header className="detail-head">
        <h2>{loc(rule.title)}</h2>
        <span className="tags">
          {[rule.expansion, ...(rule.alsoIn ?? [])].map((e) => <ExpansionTag key={e} id={e} />)}
        </span>
      </header>
      <p className="lead"><GameText text={loc(rule.summary)} /></p>
      {art.length > 0 && (
        <div className="rule-art">
          {art.map((a) => (
            <figure key={a.src}>
              <img src={a.src} alt={a.variant ? `${loc(rule.title)} (${t(`rule.art.${a.variant}`)})` : loc(rule.title)} />
              {a.variant && <figcaption>{t(`rule.art.${a.variant}`)}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      <ul className="bullets">
        {rule.body[lang].map((line, i) => <li key={i}><GameText text={line} /></li>)}
      </ul>
      {rule.related.some((r) => ruleById[r] && ruleAvailable(ruleById[r], has)) && (
        <section className="related">
          <h3>{t('common.related')}</h3>
          <div className="chips">
            {rule.related.filter((r) => ruleById[r] && ruleAvailable(ruleById[r], has)).map((r) => (
              <Link key={r} to={`/rules/${r}`} className="chip">{loc(ruleById[r].title)}</Link>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
