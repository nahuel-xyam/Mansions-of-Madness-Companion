import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useCollection } from '../collection'
import { ruleAvailable, ruleById, turnSteps } from '../data'
import { useLang } from '../i18n'
import type { TurnPhase } from '../types'

const PHASES: TurnPhase[] = ['investigator', 'mythos']

/** The two phases of a round as a fixed list of steps to read, with links to the relevant rules. */
export function Turn() {
  const { t } = useTranslation()
  const { loc } = useLang()
  const { has } = useCollection()

  return (
    <div className="page turn">
      <h2>{t('nav.turn')}</h2>
      {PHASES.map((phase) => (
        <section key={phase} className="turn-phase">
          <h3>{t(`turn.phase.${phase}`)}</h3>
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
      ))}
    </div>
  )
}
