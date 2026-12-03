import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useCollection } from '../collection'
import { ruleAvailable, ruleById, turnSteps } from '../data'
import { useLang } from '../i18n'
import type { TurnPhase } from '../types'

const PHASES: TurnPhase[] = ['investigator', 'mythos']

/** The steps of each phase of a round, to read, with links to the relevant rules. A toggle picks the phase. */
export function Turn() {
  const { t } = useTranslation()
  const { loc } = useLang()
  const { has } = useCollection()
  const [phase, setPhase] = useState<TurnPhase>('investigator')

  return (
    <div className="page turn">
      <h2>{t('nav.turn')}</h2>
      <div className="phase-toggle" role="tablist">
        {PHASES.map((p) => (
          <button key={p} role="tab" aria-selected={p === phase} className={p === phase ? 'on' : ''} onClick={() => setPhase(p)}>
            {t(`turn.phase.${p}`)}
          </button>
        ))}
      </div>
      <section className="turn-phase" role="tabpanel">
        <ol className="turn-steps">
          {turnSteps.filter((s) => s.phase === phase).map((s) => {
            const related = s.related.filter((r) => ruleById[r] && ruleAvailable(ruleById[r], has))
            return (
              <li key={s.id} className="turn-step">
                <b className="turn-title">{loc(s.title)}</b>
                <p>{loc(s.text)}</p>
                {related.length > 0 && (
                  <div className="chips">
                    {related.map((r) => <Link key={r} to={`/rules/${r}`} className="chip">{loc(ruleById[r].title)}</Link>)}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
