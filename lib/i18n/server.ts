// lib/i18n/server.ts — utilitaires pour les routes API (e-mails, lettres, messages)
import { DEFAULT_LANG, LANG_COOKIE, langFromAcceptLanguage, normalizeLang, type Lang } from "./config"
import { EN } from "./en"

/** Langue d'une requête : cookie « lang », sinon Accept-Language, sinon français. */
export function getRequestLang(request: {
  cookies?: { get(name: string): { value: string } | undefined }
  headers: { get(name: string): string | null }
}): Lang {
  return (
    normalizeLang(request.cookies?.get(LANG_COOKIE)?.value) ??
    langFromAcceptLanguage(request.headers.get("accept-language")) ??
    DEFAULT_LANG
  )
}

/** Même principe que côté client : le français sert de clé. */
export function tr(fr: string, lang: Lang, vars?: Record<string, string | number>): string {
  let text = lang === "en" ? EN[fr] ?? EN[fr.trim()] ?? fr : fr
  if (vars) text = text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
  return text
}

export type { Lang }

/**
 * Langue enregistrée pour un utilisateur (colonne facultative « langue » de la table users).
 * Si la colonne n'existe pas, ou si l'utilisateur n'a pas de langue, on envoie en français.
 */
export async function getUserLang(client: any, userId: string | number | null | undefined): Promise<Lang> {
  if (userId === null || userId === undefined) return DEFAULT_LANG
  try {
    const { data, error } = await client.from("users").select("langue").eq("id", userId).maybeSingle()
    if (error) return DEFAULT_LANG
    return normalizeLang(data?.langue) ?? DEFAULT_LANG
  } catch {
    return DEFAULT_LANG
  }
}
