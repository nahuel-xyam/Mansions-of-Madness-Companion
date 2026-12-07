import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ExpansionTag, SearchBox } from '../components/bits'
import { useCollection } from '../collection'
import { cards, investigators, monsters, ruleAvailable, ruleRank, rules, ruleSearchText, scenarios } from '../data'
import { useLang } from '../i18n'
import { matches, titleRank } from '../lib/text'
import type { ExpansionId } from '../types'
import { GameText } from '../components/GameText'

interface Hit {
  key: string
  to: string
  title: string
  sub: React.ReactNode
  expansion: ExpansionId
  /** Name match, lower is better (see titleRank). */
  rank: number
}

/** One search box over rules, monsters, investigators and scenarios, in both languages. */
export function Search() {
  const { t } = useTranslation()
  const { lang, loc } = useLang()
  const { has } = useCollection()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  // Kept in the URL, so coming back from a result shows the same results.
  const setQuery = (q: string) => setParams(q ? { q } : {}, { replace: true })

  const groups = useMemo(() => {
    if (!query.trim()) return []
    // Best name match first (exact, starts with, a word starts with…), then A–Z
    const byRank = (a: Hit, b: Hit) => a.rank - b.rank || a.title.replace(/"/g, '').localeCompare(b.title.replace(/"/g, ''), lang)
    return [
      {
        key: 'rules',
        hits: rules
          .filter((r) => ruleAvailable(r, has))
          .filter((r) => matches(query, ...ruleSearchText(r, lang)))
          .map((r): Hit => ({ key: r.id, to: `/rules/${r.id}`, title: loc(r.title), sub: <GameText text={loc(r.summary)} />, expansion: r.expansion, rank: ruleRank(query, r) })),
      },
      {
        key: 'monsters',
        hits: monsters
          .filter((m) => has(m.expansion))
          .filter((m) => matches(query, m.name.en, m.name.es))
          .map((m): Hit => ({
            key: m.id,
            to: `/monsters?open=${m.id}`,
            title: loc(m.name),
            sub: `${t('monster.awareness')} ${m.awareness} · ${t('monster.horror')} ${m.horror} · ${t('monster.brawn')} ${m.brawn}`,
            expansion: m.expansion,
            rank: titleRank(query, m.name.en, m.name.es),
          })),
      },
      {
        key: 'investigators',
        hits: investigators
          .filter((i) => has(i.expansion))
          .filter((i) => matches(query, i.name, i.title.en, i.title.es, i.ability[lang]))
          .map((i): Hit => ({ key: i.id, to: `/investigators/${i.id}`, title: i.name, sub: loc(i.title), expansion: i.expansion, rank: titleRank(query, i.name, i.title.en, i.title.es) })),
      },
      {
        key: 'cards',
        hits: cards
          .filter((c) => has(c.expansion))
          .filter((c) => matches(query, c.name.en, c.name.es))
          .map((c): Hit => ({
            key: c.id,
            to: `/cards?q=${encodeURIComponent(c.name[lang])}`,
            title: loc(c.name),
            sub: [t(`card.kind.${c.kind}`), ...c.traits.map((tr) => t(`card.traits.${tr}`))].join(' · '),
            expansion: c.expansion,
            rank: titleRank(query, c.name.en, c.name.es),
          })),
      },
      {
        key: 'scenarios',
        hits: scenarios
          .filter((s) => has(s.expansion))
          .filter((s) => matches(query, s.name.en, s.name.es))
          .map((s): Hit => ({ key: s.id, to: `/scenarios/${s.id}`, title: loc(s.name), sub: t('scenario.minutes', { min: s.minutes[0], max: s.minutes[1] }), expansion: s.expansion, rank: titleRank(query, s.name.en, s.name.es) })),
      },
    ]
      .map((g) => ({ ...g, hits: g.hits.sort(byRank) }))
      .filter((g) => g.hits.length > 0)
  }, [query, lang, loc, has, t])

  const total = groups.reduce((n, g) => n + g.hits.length, 0)

  return (
    <div className="page">
      <h2>{t('nav.search')}</h2>
      <SearchBox value={query} onChange={setQuery} autoFocus />
      {!query.trim() && <p className="hint">{t('search.hint')}</p>}
      {query.trim() && <p className="count">{t('common.results', { count: total })}</p>}
      {query.trim() && total === 0 && <p className="empty">{t('common.noResults')}</p>}
      {groups.map((g) => (
        <section key={g.key} className="search-group">
          <h3>{t(`nav.${g.key}`)}</h3>
          <ul className="rule-list">
            {g.hits.map((h) => (
              <li key={h.key}>
                <Link to={h.to} className="rule-row search-hit">
                  <span className="rule-title">
                    {h.title}
                    {h.expansion !== 'core' && <ExpansionTag id={h.expansion} />}
                  </span>
                  <span className="rule-summary">{h.sub}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
