// lib/i18n/config.ts
// Réglages communs (serveur + client) de la gestion des langues.
export type Lang = "fr" | "en"

export const LANGS: readonly Lang[] = ["fr", "en"]
export const DEFAULT_LANG: Lang = "fr"
export const LANG_COOKIE = "lang"

export const LOCALES: Record<Lang, string> = { fr: "fr-FR", en: "en-GB" }

export function normalizeLang(value: string | null | undefined): Lang | null {
  const v = (value || "").toLowerCase().slice(0, 2)
  return v === "fr" || v === "en" ? v : null
}

/** Langue préférée d'après l'en-tête Accept-Language (ex. « en-US,en;q=0.9,fr;q=0.8 »). */
export function langFromAcceptLanguage(header: string | null | undefined): Lang | null {
  if (!header) return null
  for (const part of header.split(",")) {
    const l = normalizeLang(part.trim().split(";")[0])
    if (l) return l
  }
  return null
}
