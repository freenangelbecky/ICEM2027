"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter, usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useI18n } from "@/lib/i18n"
import { LanguageSwitcher } from "@/components/language-switcher"

interface NavbarProps {
  role: "admin" | "participant"
}
interface NavLink {
  href: string;
  label: string;
  isNew?: boolean;
}

const Badge = () => {
  const { t } = useI18n()
  return (
    <span className="ml-1.5 inline-flex items-center rounded-full bg-clay px-2 py-0.5 text-xs font-semibold text-white motion-safe:animate-pulse">
      {t("new")}
    </span>
  )
};

export function Navbar({ role }: NavbarProps) {
  const { t, c } = useI18n()
  const router = useRouter()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  const linksAdmin: NavLink[] = [
    { href: "/admin/dashboard", label: t("Tableau de bord") },
    { href: "/admin/full-papers", label: t("Articles Acceptés") },
    { href: "/admin/authors", label: t("Inscrits au site") },
    { href: "/admin/participants-list", label: t("Inscrits au colloque") },
    // { href: "/admin/call-for-papers", label: "Appel à Communications" },
   // { href: "/admin/program", label: "Programme" },
  //  { href: "/admin/location", label: "Localisation" },
    { href: "/admin/profile", label: t("Mon profil") },
  ];

  const linksParticipant: NavLink[] = [
    { href: "/participant/dashboard", label: t("Tableau de bord") },
    { href: "/call-for-papers", label: t("Appel à communication") },
   // { href: "/participant/submit-paper", label: "Soumission" },
    //{ href: "/register-event", label: "Inscription" },
   // { href: "/program", label: "Programme", isNew: true },
   // { href: "/location", label: "Localisation" },
    { href: "/participant/profile", label: t("Mon profil") },
  ];

  const links: NavLink[] = role === "admin" ? linksAdmin : linksParticipant;
  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur" aria-label={t("Navigation de l'espace connecté")}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-2 py-2 lg:px-4 xl:px-8">
        {/* Logo & titre */}
        <div className="ml-1 flex flex-shrink-0 items-center gap-2 lg:ml-0 lg:gap-3">
          <Image
            src="/logo-3e.png"
            alt={t("Logo Unité de Recherche 3E")}
            width={50}
            height={50}
            className="h-14 w-auto object-contain lg:h-16"
          />
          <Link
            href={`/${role}/dashboard`}
            className="hidden font-display text-sm font-bold uppercase leading-tight text-brand-900 lg:block"
          >
            
            {c.shortName} – {c.edition}{" "}<br />{c.title}
          </Link>
        </div>

        {/* Liens (bureau) */}
        <div className="mx-auto hidden max-w-4xl flex-1 items-center justify-center px-4 lg:flex">
          <div className="flex items-center gap-1 whitespace-nowrap lg:gap-2 xl:gap-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`relative whitespace-nowrap px-1.5 py-1 text-xs transition-colors lg:px-2 lg:text-sm ${
                  isActive(link.href)
                    ? "font-semibold text-brand-900 after:absolute after:inset-x-1.5 after:-bottom-0.5 after:h-0.5 after:bg-sun"
                    : "text-brand-800 hover:text-brand-950 hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4"
                }`}
              >
                {link.label}
                {link.isNew && <Badge />}
              </Link>
            ))}
          </div>
        </div>

        {/* Déconnexion */}
        <div className="mr-1 hidden flex-shrink-0 items-center gap-1 lg:mr-0 lg:flex lg:gap-2">
          {role === "participant" && <LanguageSwitcher />}
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="flex items-center gap-1 whitespace-nowrap border-brand-700 bg-white px-2 py-1.5 text-xs text-brand-800 hover:bg-brand-50 lg:gap-2 lg:px-3 lg:text-sm"
          >
            <LogOut className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            <span className="hidden xl:inline">{t("Déconnexion")}</span>
          </Button>
        </div>

        {/* Bouton menu mobile */}
        <button
          data-plain
          aria-label={t("Menu")}
          aria-expanded={isOpen}
          className="ml-auto bg-transparent p-1.5 text-brand-800 lg:hidden"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Menu mobile */}
      {isOpen && (
        <div className="space-y-1 border-t border-brand-100 bg-mist px-4 py-4 lg:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`block rounded-md px-3 py-2 text-sm transition-colors hover:bg-white ${
                isActive(link.href) ? "bg-white font-semibold text-brand-900" : "text-brand-800"
              }`}
              onClick={() => setIsOpen(false)}
            >
              {link.label}
              {link.isNew && <Badge />}
            </Link>
          ))}
          {role === "participant" && <LanguageSwitcher className="mt-2" />}
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-2 border-brand-700 bg-white text-brand-800 hover:bg-brand-50"
          >
            <LogOut className="h-4 w-4" />
            
            {t("Se déconnecter")}
          </Button>
        </div>
      )}

      {/* Filet de marque */}
      <div aria-hidden className="h-0.5 bg-transition-strip" />
    </nav>
  );
}
