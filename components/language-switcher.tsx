// components/language-switcher.tsx
"use client"

import { useI18n } from "@/lib/i18n"
import type { Lang } from "@/lib/i18n"

const OPTIONS: { code: Lang; label: string; name: string }[] = [
  { code: "fr", label: "FR", name: "Français" },
  { code: "en", label: "EN", name: "English" },
]

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang } = useI18n()
  return (
    <div
      role="group"
      aria-label="Langue / Language"
      className={`inline-flex overflow-hidden rounded-md border border-brand-300 bg-white text-xs font-semibold ${className}`}
    >
      {OPTIONS.map((o) => {
        const active = lang === o.code
        return (
          <button
            key={o.code}
            type="button"
            lang={o.code}
            title={o.name}
            aria-label={o.name}
            aria-pressed={active}
            onClick={() => setLang(o.code)}
            className={`px-2.5 py-1.5 transition-colors ${
              active ? "bg-brand-700 text-white" : "bg-white text-brand-800 hover:bg-brand-50"
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
