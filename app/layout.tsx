import './globals.css'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Public_Sans } from 'next/font/google'
import React from 'react'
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

export const metadata: Metadata = {
  title:
    'ICEM 2027 — 4ème EDITION — Colloque International en Économie et Gestion — CHANGEMENT CLIMATIQUE ET MODÈLES DURABLES',
  description:
    'ICEM 2027, 4ème EDITION, Colloque International en Économie et Gestion, 16, 17, 18 AVRIL 2027, Djerba, TUNISIE. CHANGEMENT CLIMATIQUE ET MODÈLES DURABLES.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head />
      <body className={`${display.variable} ${body.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
