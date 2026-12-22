
// components/scroll-to-top.tsx
"use client"

import { useI18n } from "@/lib/i18n"

export function ScrollToTop() {
  const { t } = useI18n()
  return (
    <a
      href="#header"
      className="fixed bottom-6 right-6 z-50 rounded-full bg-brand-700 p-3 text-white shadow-lg transition-colors hover:bg-brand-800"
      aria-label={t("Retour en haut")}
    >
      ↑
    </a>
  )
}
