// components/home-footer.tsx
"use client"

export function HomeFooter() {
  return (
    <footer className="bg-brand-950 text-white">
      <div aria-hidden className="h-1.5 bg-transition-strip" />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 sm:items-end">
        <div>
          <p className="font-display text-xl font-bold">
            3ème Colloque International en Économie et Gestion
          </p>
          <p className="mt-1 text-brand-200">
            Changement climatique et modèles durables
          </p>
        </div>
        <div className="sm:text-right">
          <p>
            Contact :{" "}
            <a
              href="mailto:3e.colloque2025@gmail.com"
              className="underline decoration-sun decoration-2 underline-offset-4 hover:text-sun"
            >
              3e.colloque2025@gmail.com
            </a>
          </p>
          <p className="mt-3 text-sm text-brand-300">
            © 2026 Économie Entreprise Environnement (3E)
          </p>
        </div>
      </div>
    </footer>
  )
}
