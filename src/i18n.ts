import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import { translations } from './countries/countries'
import { chinese, chineseQuizTypes } from './strings/chinese'
import { english } from './strings/english'

const STORAGE_KEY = 'language'

export const LANGUAGE_NAMES = {
  en: 'English',
  'zh-CN': '中文',
}

const getChineseNames = () =>
  Object.fromEntries(
    Object.entries(translations).map(([kind, names]) => [
      kind,
      Object.fromEntries(Object.entries(names).map(([name, translated]) => [name, translated['zh-CN']])),
    ]),
  )

i18next.use(initReactI18next).init({
  lng: localStorage.getItem(STORAGE_KEY) ?? 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  resources: {
    en: { translation: english },
    'zh-CN': { translation: chinese, quizTypes: chineseQuizTypes, ...getChineseNames() },
  },
})

document.documentElement.lang = i18next.language

i18next.on('languageChanged', (language) => {
  localStorage.setItem(STORAGE_KEY, language)
  document.documentElement.lang = language
})
