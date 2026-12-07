import './globals.css'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Public_Sans } from 'next/font/google'
import React from 'react'
import "leaflet/dist/leaflet.css";

// Titres : Bricolage Grotesque (caractère affirmé, lisible en grand)
// Texte courant : Public Sans (sobre, très lisible, accents français complets)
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
    '3ème Colloque International en Économie et Gestion — Changement climatique et modèles durables',
  description:
    'Colloque International en Économie et Gestion, 3ème édition. Thème : changement climatique et modèles durables.',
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
