"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { LogOut, Menu, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export function ParticipantNavbar() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/")
  }

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="flex  px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo/Title */}
          <Image
                            src="/logo-3e.png" // Doit être dans /public/logo-3e.png
                            alt="Logo Unité de Recherche 3E"
                            width={70}
                            height={70}
                            className="object-contain h-15 w-auto md:h-20 md:w-20" // Taille responsive
                          />
          <Link href="/participant/dashboard" className="text-base font-bold text-blue-900">
            3ème Edition du Colloque International <br/>en Economie et Gestion <br/>Djerba, Tunisie 2026
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex justify-between items-center gap-6 px-20">
            <Link href="/participant/dashboard" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
              Dashboard
            </Link>
            <Link href="/call-for-papers" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
              Appel à Communications
            </Link>
            <Link href="/participant/submit-paper" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
              Soumission
            </Link>
            <Link
              href="/register-event"
              className="block text-gray-600 hover:text-gray-900 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              Inscription
            </Link>
            
            <Link href="/program" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
              Programme
            </Link>
            
            <Link href="/location" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
              Localisation
            </Link>
            <Link href="/participant/profile" className="text-gray-600 hover:text-gray-900 transition-colors text-sm pr-8">
              Mon profil
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2 bg-transparent"
            >
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden mt-4 space-y-3 border-t pt-4">
            <Link
              href="/participant/dashboard"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Dashboard
            </Link>
            <Link
              href="/call-for-papers"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Appel à Communications
            </Link>
            <Link
              href="/participant/submit-paper"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Soumission
            </Link>
            <Link
              href="/register-event"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Inscription
            </Link>
            <Link
              href="/program"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Programme
            </Link>
            <Link
              href="/participant/profile"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Mon profil
            </Link>
            <Link
              href="/location"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Localisation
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
    </nav>
  )
}
