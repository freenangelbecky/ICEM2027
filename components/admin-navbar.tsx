"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { LogOut, Menu, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export function AdminNavbar() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/")
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur">
      <div className="flex px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo/Title */}
          <Image
                            src="/logo-3e.png" 
                            alt="Logo Unité de Recherche 3E"
                            width={70}
                            height={70}
                            className="object-contain h-15 w-auto md:h-20 md:w-20"/>
          <Link href="/participant/dashboard" className="font-display text-sm font-bold text-brand-900">
            ICEM 2027 – 4ème édition du Colloque <br/>International en Économie et Gestion <br/>Djerba, Tunisie
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex gap-6 items-center">
            <Link href="/admin/dashboard" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Accueil
            </Link>
            <Link href="/admin/full-papers" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Articles Acceptés
            </Link>
            <Link href="/admin/authors" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Auteurs
            </Link>
            <Link href="/admin/participants-list" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Participants
            </Link>
            <Link href="/admin/call-for-papers" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Appel à Communications
            </Link>
            <Link href="/admin/program" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Programme
            </Link>
            <Link href="/admin/modalites" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Modalités
            </Link>
            <Link href="/admin/location" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Localisation
            </Link>
            <Link href="/admin/profile" className="text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm">
              Mon profil
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2 border-brand-700 bg-white text-brand-800 hover:bg-brand-50"
            >
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button data-plain aria-label="Menu" className="bg-transparent text-brand-800 md:hidden" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden mt-4 space-y-3 border-t border-brand-100 pt-4">
            <Link
              href="/admin/dashboard"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Dashboard
            </Link>
            <Link
              href="/admin/full-papers"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Articles Acceptés
            </Link>
            <Link
              href="/admin/authors"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Auteurs
            </Link>
            <Link
              href="/admin/participants-list"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Participants
            </Link>
            <Link
              href="/admin/call-for-papers"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Appel à Communications
            </Link>
            <Link
              href="/admin/program"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Programme
            </Link>
            <Link
              href="/admin/modalites"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Modalités
            </Link>
            <Link
              href="/admin/location"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Localisation
            </Link>
            <Link
              href="/admin/profile"
              className="block text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Mon profil
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 bg-transparent"
            >
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </Button>
          </div>
        )}
      </div>
      <div aria-hidden className="h-0.5 bg-transition-strip" />
    </nav>
  )
}
