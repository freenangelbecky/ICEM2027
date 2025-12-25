"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { LogOut, Menu, X } from "lucide-react"
import Link from "next/link"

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
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo/Title */}
          <Link href="/participant/dashboard" className="text-xl font-bold text-blue-900">
            Colloque 2024
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex gap-6 items-center">
            <Link href="/participant/dashboard" className="text-gray-600 hover:text-gray-900 transition-colors">
              Dashboard
            </Link>
            <Link href="/participant/submit-paper" className="text-gray-600 hover:text-gray-900 transition-colors">
              Soumettre article
            </Link>
            <Link href="/call-for-papers" className="text-gray-600 hover:text-gray-900 transition-colors">
              Appel à Communications
            </Link>
            <Link href="/program" className="text-gray-600 hover:text-gray-900 transition-colors">
              Programme
            </Link>
            <Link href="/participant/profile" className="text-gray-600 hover:text-gray-900 transition-colors">
              Mon profil
            </Link>
            <Link href="/location" className="text-gray-600 hover:text-gray-900 transition-colors">
              Localisation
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
              href="/participant/submit-paper"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Soumettre article
            </Link>
            <Link
              href="/call-for-papers"
              className="block text-gray-600 hover:text-gray-900 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Appel à Communications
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
