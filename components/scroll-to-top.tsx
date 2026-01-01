// components/scroll-to-top.tsx
"use client"

export function ScrollToTop() {
  return (
    <a
      href="#header"
      className="fixed bottom-6 right-6 bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
      aria-label="Retour en haut"
    >
      ↑
    </a>
  )
}