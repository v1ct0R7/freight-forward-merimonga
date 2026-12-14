import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const sqModules = import.meta.glob('../locales/sq/*.json', { eager: true, import: 'default' })
const enLoaders = import.meta.glob('../locales/en/*.json', { import: 'default' })

function merge(mods) {
  return Object.values(mods).reduce((acc, m) => ({ ...acc, ...m }), {})
}

export const LANGUAGES = ['sq', 'en']
const STORAGE_KEY = 'dergesa.lang'

function initialLanguage() {
  const fromUrl = new URLSearchParams(window.location.search).get('lang')
  if (LANGUAGES.includes(fromUrl)) return fromUrl
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (LANGUAGES.includes(saved)) return saved
  } catch { /* storage blocked */ }
  return 'sq'
}

async function loadEnglish() {
  if (i18n.hasResourceBundle('en', 'translation')) return
  const mods = await Promise.all(Object.values(enLoaders).map((load) => load()))
  i18n.addResourceBundle('en', 'translation', mods.reduce((acc, m) => ({ ...acc, ...m }), {}), true, true)
}

export async function setLanguage(lng) {
  if (lng === 'en') await loadEnglish()
  await i18n.changeLanguage(lng)
  try { localStorage.setItem(STORAGE_KEY, lng) } catch { /* ignore */ }
}

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
})

export async function initI18n() {
  const lng = initialLanguage()
  await i18n.use(initReactI18next).init({
    resources: { sq: { translation: merge(sqModules) } },
    lng: 'sq',
    fallbackLng: 'sq',
    interpolation: { escapeValue: false },
    returnNull: false,
  })
  document.documentElement.lang = 'sq'
  if (lng !== 'sq') await setLanguage(lng)
  return i18n
}

export default i18n
