"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { LogOut, Menu, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface NavbarProps {
  role: "admin" | "participant"
}

export function Navbar({ role }: NavbarProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/")
  }

  const linksAdmin = [
    { href: "/admin/dashboard", label: "Dashboard" },
    { href: "/admin/full-papers", label: "Articles Acceptés" },
    { href: "/admin/authors", label: "Auteurs" },
    { href: "/admin/participants-list", label: "Participants" },
    { href: "/admin/call-for-papers", label: "Appel à Communications" },
    { href: "/admin/program", label: "Programme" },
    { href: "/admin/modalites", label: "Modalités" },
    { href: "/admin/location", label: "Localisation" },
    { href: "/admin/profile", label: "Mon profil" },
  ]

  const linksParticipant = [
    { href: "/participant/dashboard", label: "Dashboard" },
    { href: "/call-for-papers", label: "Appel à Communications" },
    { href: "/participant/submit-paper", label: "Soumission" },
    { href: "/register-event", label: "Inscription" },
    { href: "/program", label: "Programme" },
    { href: "/location", label: "Localisation" },
    { href: "/participant/profile", label: "Mon profil" },
  ]

  const links = role === "admin" ? linksAdmin : linksParticipant

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between">
        {/* Logo & Title */}
        <div className="flex items-center gap-4 md:gap-6">
          <Image
            src="/logo-3e.png"
            alt="Logo Unité de Recherche 3E"
            width={70}
            height={70}
            className="object-contain h-16 w-auto md:h-20 md:w-20"
          />
          <Link href={`/${role}/dashboard`} className="text-blue-900 font-bold text-sm md:text-base leading-tight">
            3ème Edition du Colloque International <br />
            en Economie et Gestion <br />
            Djerba, Tunisie 2026
          </Link>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6">
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="text-gray-600 hover:text-gray-900 transition-colors text-sm"
            >
              {link.label}
            </Link>
          ))}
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
        <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden px-4 py-3 border-t space-y-3">
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="block text-gray-600 hover:text-gray-900 transition-colors text-sm"
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </Link>
          ))}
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
    </nav>
  )
}
