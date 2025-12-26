import './globals.css'
import { GeistSans } from 'geist/font/sans'
import React from 'react'
import "leaflet/dist/leaflet.css";

// ⚠️ On n'applique pas GeistSans directement sur <html> pour éviter l'erreur
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head />
      <body>
        {/* On applique la police à un div englobant le contenu */}
        <div className={GeistSans.className}>
          {children}
        </div>
      </body>
    </html>
  )
}
