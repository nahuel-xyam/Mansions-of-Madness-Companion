import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BackButton, Chip, ExpansionTag, SearchBox } from '../components/bits'
import { useCollection } from '../collection'
import { ruleArt, ruleAvailable, ruleById, ruleRank, rules, ruleSearchText } from '../data'
import { useLang } from '../i18n'
import { matches } from '../lib/text'
import type { RuleCategory } from '../types'
import { GameText } from '../components/GameText'
import { RuleText } from '../components/RuleText'
import { useRuleView } from '../ruleView'

const CATEGORIES: RuleCategory[] = ['general', 'turn', 'actions', 'tests', 'monsters', 'damage', 'cards', 'board', 'app', 'faq']

export function Rules() {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<RuleCategory | 'all'>('all')

  const list = useMemo(() => {
    return rules
      .filter((r) => ruleAvailable(r, has))
      .filter((r) => category === 'all' || r.category === category)
      // Titles and aliases in both languages, so English terms work in Spanish mode and vice versa;
      // the full text too, so a word that only appears in the detailed view still finds the rule.
      .filter((r) => matches(query, ...ruleSearchText(r, lang)))
      // Best title match first (so "fire" puts Fire above the rules that only mention it), then A–Z
      .map((r) => ({ r, rank: ruleRank(query, r) }))
      .sort((a, b) => a.rank - b.rank || loc(a.r.title).localeCompare(loc(b.r.title), lang))
      .map(({ r }) => r)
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
  const { view, setView } = useRuleView()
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
      {rule.detail && (
        <div className="segmented rule-view" role="group" aria-label={t('rule.view.label')}>
          {(['summary', 'detail'] as const).map((v) => (
            <button key={v} className={view === v ? 'active' : ''} aria-pressed={view === v} onClick={() => setView(v)}>
              {t(`rule.view.${v}`)}
            </button>
          ))}
        </div>
      )}
      {rule.detail && view === 'detail' ? (
        <section className="rule-full">
          <RuleText items={rule.detail[lang]} />
          {rule.sources && (
            <p className="source">
              {t('rule.source')}: {rule.sources.map((s) => `${t(`rule.sources.${s.doc}`)} ${t('rule.page', { page: s.page })}`).join(' · ')}
            </p>
          )}
          {lang === 'es' && <p className="note">⚠ {t('rule.unofficialEs')}</p>}
        </section>
      ) : (
        <ul className="bullets">
          {rule.body[lang].map((line, i) => <li key={i}><GameText text={line} /></li>)}
        </ul>
      )}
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
