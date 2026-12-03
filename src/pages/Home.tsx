import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useCollection } from '../collection'
import { expansions, homeArt } from '../data'

// Public-domain art, see public/art/pd/CREDITS.md
const art = (file: string) => `url(${import.meta.env.BASE_URL}art/pd/${file}.webp)`

const SECTIONS = [
  { to: '/rules', key: 'rules', icon: '❦', art: 'alchemy-three-tiered-diagram' },
  { to: '/monsters', key: 'monsters', icon: '☠', art: 'montfort-colossal-octopus-kraken' },
  { to: '/investigators', key: 'investigators', icon: '⚲', art: 'flammarion-woodcut-edge-of-cosmos' },
  { to: '/cards', key: 'cards', icon: '✧', art: 'dore-paradise-lost-satan' },
  { to: '/turn', key: 'turn', icon: '☾', art: 'dore-inferno-charon' },
  { to: '/dice', key: 'dice', icon: '⚄', art: 'haeckel-actiniae-sea-anemones' },
  { to: '/scenarios', key: 'scenarios', icon: '❖', art: 'weird-tales-1923-10-cover' },
] as const

export function Home() {
  const { t } = useTranslation()
  const { owned } = useCollection()
  return (
    <div className="home">
      <section className="hero has-art" style={{ backgroundImage: homeArt
        ? `linear-gradient(to bottom, rgba(20,17,15,0.05) 30%, rgba(20,17,15,0.85)), url(${homeArt})`
        : `linear-gradient(to bottom, rgba(20,17,15,0.35), rgba(20,17,15,0.92)), ${art('clarke-fall-of-the-house-of-usher')}` }}>
        <h1>{t('app.name')}</h1>
        <p>{t('app.tagline')}</p>
      </section>
      <div className="tiles">
        {SECTIONS.map((s) => (
          <Link key={s.to} to={s.to} className="tile" style={{ backgroundImage: `linear-gradient(160deg, rgba(39,33,28,0.80), rgba(20,17,15,0.94)), ${art(s.art)}` }}>
            <span className="tile-icon" aria-hidden>{s.icon}</span>
            <span className="tile-title">{t(`nav.${s.key}`)}</span>
            <span className="tile-desc">{t(`home.${s.key}Desc`)}</span>
          </Link>
        ))}
      </div>
      <Link to="/settings" className="collection-line">
        {t('home.collection', { count: owned.size, total: expansions.length })} →
      </Link>
      <p className="disclaimer">{t('app.disclaimer')}</p>
    </div>
  )
}
