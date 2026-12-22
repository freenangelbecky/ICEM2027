// lib/i18n/index.ts — point d'entrée côté client
export { LanguageProvider, useI18n, useConference, translate } from "./provider"
export { LANGS, DEFAULT_LANG, LANG_COOKIE, LOCALES, normalizeLang } from "./config"
export type { Lang } from "./config"
