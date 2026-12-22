import './globals.css'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Public_Sans } from 'next/font/google'
import React from 'react'
import { cookies, headers } from 'next/headers'
import { LanguageProvider } from '@/lib/i18n'
import { DEFAULT_LANG, LANG_COOKIE, langFromAcceptLanguage, normalizeLang, type Lang } from '@/lib/i18n/config'
import { getConference } from '@/lib/conference-content'
import "leaflet/dist/leaflet.css";

const display = localFont({
  src: '../public/fonts/BricolageGrotesque.ttf',
  weight: '200 800',
  style: 'normal',
  variable: '--font-display',
  display: 'swap',
})
const body = Public_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-body',
  display: 'swap',
})

// Langue : cookie « lang » (choix de l'utilisateur), sinon langue du navigateur, sinon français
function currentLang(): Lang {
  return (
    normalizeLang(cookies().get(LANG_COOKIE)?.value) ??
    langFromAcceptLanguage(headers().get('accept-language')) ??
    DEFAULT_LANG
  )
}

export function generateMetadata(): Metadata {
  const c = getConference(currentLang())
  return {
    title: `${c.shortName} — ${c.edition} — ${c.title} — ${c.theme}`,
    description: `${c.shortName}, ${c.edition}, ${c.title}, ${c.dates}, ${c.lieuVille}. ${c.theme}.`,
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = currentLang()
  return (
    <html lang={lang}>
      <head />
      <body className={`${display.variable} ${body.variable} font-sans antialiased`}>
        <LanguageProvider initialLang={lang}>{children}</LanguageProvider>
      </body>
    </html>
  )
}
