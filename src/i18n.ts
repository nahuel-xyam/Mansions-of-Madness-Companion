import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import en from './locales/en.json'
import es from './locales/es.json'
import type { Lang, Localized } from './types'

const STORAGE_KEY = 'mom.lang'

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'en' || saved === 'es') return saved
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en'
}

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, es: { translation: es } },
  lng: initialLang(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

document.documentElement.lang = i18n.language
i18n.on('languageChanged', (lng) => {
  localStorage.setItem(STORAGE_KEY, lng)
  document.documentElement.lang = lng
})

export function useLang() {
  const { i18n: inst } = useTranslation()
  const lang: Lang = inst.language === 'es' ? 'es' : 'en'
  const loc = (text: Localized) => text[lang] || text.en
  return { lang, loc, setLang: (l: Lang) => void inst.changeLanguage(l) }
}

export default i18n
