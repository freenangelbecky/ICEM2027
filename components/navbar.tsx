"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface NavbarProps {
  role: "admin" | "participant"
}
interface NavLink {
  href: string;
  label: string;
  isNew?: boolean;  // ← Nouvelle propriété
}

const Badge = () => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-full animate-pulse">
    new
  </span>
);

export function Navbar({ role }: NavbarProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  const linksAdmin: NavLink[] = [
    { href: "/admin/dashboard", label: "Tableau de bord" },
    { href: "/admin/full-papers", label: "Articles Acceptés" },
    { href: "/admin/authors", label: "Inscrits au site" },
    { href: "/admin/participants-list", label: "Inscrits au colloque" },
   // { href: "/admin/call-for-papers", label: "Appel à Communications" },
    { href: "/admin/program", label: "Programme" },
    { href: "/admin/location", label: "Localisation" },
    { href: "/admin/profile", label: "Mon profil" },
  ];

  const linksParticipant: NavLink[] = [
    { href: "/participant/dashboard", label: "Tableau de bord" },
    { href: "/call-for-papers", label: "Appel à communication" },
    { href: "/participant/submit-paper", label: "Soumission" },
    { href: "/register-event", label: "Inscription", isNew: true },
    { href: "/program", label: "Programme", isNew: true },
    { href: "/location", label: "Localisation" },
    { href: "/participant/profile", label: "Mon profil" },
  ];

  const links: NavLink[] = role === "admin" ? linksAdmin : linksParticipant;

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-2 lg:px-4 xl:px-8 py-3 flex items-center justify-between">
        {/* Logo & Title - ALIGNÉ À GAUCHE */}
        <div className="flex items-center gap-2 lg:gap-3 flex-shrink-0 ml-1 lg:ml-0">
          <Image
            src="/logo-3e.png"
            alt="Logo Unité de Recherche 3E"
            width={50}
            height={50}
            className="object-contain h-16 w-auto lg:h-20"
          />
          <Link
            href={`/${role}/dashboard`}
            className="hidden lg:block text-blue-900 font-bold text-base leading-tight"
          >
            COLLOQUE INTERNATIONAL <br></br>EN ECONOMIE ET GESTION
          </Link>
        </div>

        {/* Desktop Links - CENTRÉ */}
        <div className="hidden lg:flex items-center gap-2 lg:gap-3 xl:gap-4 flex-1 justify-center max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-1 lg:gap-2 xl:gap-3 overflow-x-auto scrollbar-hide pb-1 whitespace-nowrap">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-600 hover:text-gray-900 transition-colors text-xs lg:text-sm px-1.5 lg:px-2 py-1 whitespace-nowrap hover:px-2.5"
              >
                {link.label}
                {link.isNew && <Badge />}
              </Link>
            ))}
          </div>
        </div>

        {/* Bouton Logout - ALIGNÉ À DROITE */}
        <div className="hidden lg:flex items-center gap-1 lg:gap-2 flex-shrink-0 mr-1 lg:mr-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="text-xs lg:text-sm flex items-center gap-1 lg:gap-2 bg-transparent border-gray-300 hover:bg-gray-50 px-2 lg:px-3 py-1.5 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            <span className="hidden xl:inline">Déconnexion</span>
          </Button>
        </div>

        {/* Mobile Menu Button - À DROITE */}
        <button className="lg:hidden p-1.5 ml-auto" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden px-4 py-4 border-t space-y-2 bg-gray-50">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block text-gray-600 hover:text-gray-900 transition-colors text-sm py-2 px-3 rounded-lg hover:bg-white"
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 mt-2"
          >
            <LogOut className="h-4 w-4" />
            Se déconnecter
          </Button>
        </div>
      )}
    </nav>
  );
}
