import { useTranslation } from 'react-i18next'
import { useCollection } from '../collection'
import { expansions } from '../data'
import { useLang } from '../i18n'
import type { Lang } from '../types'

const LANGS: { id: Lang; label: string }[] = [
  { id: 'es', label: 'Español' },
  { id: 'en', label: 'English' },
]

export function Settings() {
  const { t } = useTranslation()
  const { lang, loc, setLang } = useLang()
  const { has, toggle } = useCollection()

  return (
    <div className="page settings">
      <h2>{t('nav.settings')}</h2>

      <section>
        <h3>{t('settings.language')}</h3>
        <div className="segmented">
          {LANGS.map((l) => (
            <button key={l.id} className={lang === l.id ? 'active' : ''} onClick={() => setLang(l.id)}>{l.label}</button>
          ))}
        </div>
      </section>

      <section>
        <h3>{t('settings.collection')}</h3>
        <p className="hint">{t('settings.collectionHelp')}</p>
        <ul className="toggles">
          {expansions.map((e) => (
            <li key={e.id}>
              <label className="toggle">
                <input type="checkbox" checked={has(e.id)} onChange={() => toggle(e.id)} />
                <span className={`exp-tag exp-${e.id}`}>{loc(e.short)}</span>
                <span className="toggle-name">
                  {loc(e.name)}
                  {e.kind === 'conversion' && <small> · {t('settings.conversion')}</small>}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>{t('settings.about')}</h3>
        <p className="hint">{t('settings.version', { version: __APP_VERSION__ })}</p>
        <p className="hint">{t('app.disclaimer')}</p>
      </section>
    </div>
  )
}
