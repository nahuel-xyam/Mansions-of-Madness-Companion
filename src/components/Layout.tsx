import { NavLink, Outlet, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'
import { useLang } from '../i18n'

const NAV = [
  { to: '/', key: 'home', icon: '⌂' },
  { to: '/rules', key: 'rules', icon: '❦' },
  { to: '/monsters', key: 'monsters', icon: '☠' },
  { to: '/investigators', key: 'investigators', icon: '⚲' },
  // Dice is only on the home screen: five items is what fits on a phone.
  { to: '/scenarios', key: 'scenarios', icon: '❖' },
] as const

export function Layout() {
  const { t } = useTranslation()
  const { lang, setLang } = useLang()
  const { pathname } = useLocation()

  // Braces matter: newer browsers make scrollTo() return a Promise, which React would treat as a cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand">{t('app.short')}</NavLink>
        <div className="topbar-actions">
          <button
            className="lang-toggle"
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            aria-label={t('settings.language')}
          >
            <span className={lang === 'es' ? 'on' : ''}>ES</span>
            <span className={lang === 'en' ? 'on' : ''}>EN</span>
          </button>
          <NavLink to="/search" className="icon-btn" aria-label={t('nav.search')}>⌕</NavLink>
          <NavLink to="/settings" className="icon-btn" aria-label={t('nav.settings')}>⚙</NavLink>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
      <nav className="bottomnav">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className="navitem">
            <span className="navicon" aria-hidden>{n.icon}</span>
            <span className="navlabel">{t(`nav.${n.key}`)}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
