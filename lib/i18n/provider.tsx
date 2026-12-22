// lib/i18n/provider.tsx
"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import { DEFAULT_LANG, LANG_COOKIE, LOCALES, type Lang } from "./config"
import { EN } from "./en"
import { getConference, type ConferenceContent } from "@/lib/conference-content"

export type Vars = Record<string, string | number>

/**
 * Traduit une phrase française. Le français sert de clé : si aucune traduction
 * n'existe, la phrase d'origine est affichée (jamais de clé brute à l'écran).
 * Les variables s'écrivent {nom} dans la phrase.
 */
export function translate(fr: string, lang: Lang, vars?: Vars): string {
  let text = fr
  if (lang === "en") {
    text = EN[fr] ?? EN[fr.trim()] ?? fr
  }
  if (vars) {
    text = text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
  }
  return text
}

type I18nContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (fr: string, vars?: Vars) => string
  /** Contenu du colloque (appel à communications, comités…) dans la langue courante. */
  c: ConferenceContent
  /** Code de locale pour toLocaleDateString, etc. */
  locale: string
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function LanguageProvider({
  initialLang = DEFAULT_LANG,
  children,
}: {
  initialLang?: Lang
  children: ReactNode
}) {
  const router = useRouter()
  const [lang, setLangState] = useState<Lang>(initialLang)

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next)
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
      document.documentElement.lang = next
      router.refresh() // met à jour aussi le titre de l'onglet (rendu serveur)
    },
    [router],
  )

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      t: (fr, vars) => translate(fr, lang, vars),
      c: getConference(lang),
      locale: LOCALES[lang],
    }),
    [lang, setLang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error("useI18n doit être utilisé dans <LanguageProvider>")
  return ctx
}

/** Raccourci : contenu du colloque dans la langue courante. */
export function useConference(): ConferenceContent {
  return useI18n().c
}
