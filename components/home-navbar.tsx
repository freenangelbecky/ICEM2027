// components/home-navbar.tsx
"use client";

import { useState } from "react";
import { NavbarDropdown } from "./navbar-dropdown";
import { useI18n } from "@/lib/i18n"

const links = [
  { href: "/#appel", label: "Appel à communications" ,highlight: true},
  { href: "/#dates", label: "Dates importantes" },
  { href: "/#invite", label: "Invités d'honneur" },
  { href: "/#invites", label: "Keynote speakers" },
];

const committees = [
  { label: "Comité scientifique", href: "/comites#scientifique" },
  { label: "Comité d'organisation", href: "/comites#organisation" },
];

const linksAfter = [
 // { href: "/program-public", label: "Programme" },
  { href: "/destination#gallerie", label: "Destination Djerba" },
  { href: "/archives#title", label: "Anciennes éditions" },
];

// Soulignement ambre qui apparaît au survol / au focus clavier
const linkClass =
  "relative inline-block py-1 text-brand-800 transition-colors hover:text-brand-950 " +
  "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 " +
  "after:bg-sun after:transition-transform hover:after:scale-x-100 focus-visible:after:scale-x-100";

export function HomeNavbar() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto max-w-7xl px-4" aria-label={t("Navigation principale")}>
        <div className="flex h-14 items-center justify-center">
          {/* Desktop menu */}
          <ul className="hidden items-center gap-7 text-sm font-medium md:flex md:text-base">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className={linkClass}>
                  {t(l.label)}
                </a>
              </li>
            ))}
            <NavbarDropdown label={t("Comités")} items={committees} />
            {linksAfter.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className={linkClass}
                >
                  {t(l.label)}
                </a>
              </li>
            ))}
          </ul>

          {/* Mobile toggle button */}
          <button
            data-plain
            onClick={() => setOpen(!open)}
            aria-label={t("Menu")}
            aria-expanded={open}
            className="absolute right-4 h-8 w-8 bg-transparent md:hidden"
          >
            <span
              className={`absolute left-0 top-2 h-0.5 w-full bg-brand-800 transition-all duration-300 ${
                open ? "top-3.5 rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-3.5 h-0.5 w-full bg-brand-800 transition-all duration-300 ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-5 h-0.5 w-full bg-brand-800 transition-all duration-300 ${
                open ? "top-3.5 -rotate-45" : ""
              }`}
            />
          </button>
        </div>

        {/* Mobile menu */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out md:hidden ${
            open ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <ul className="flex flex-col gap-4 py-4 text-sm font-medium">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  onClick={() => setOpen(false)}
                  href={l.href}
                  className="text-brand-800 hover:text-brand-950"
                >
                  {t(l.label)}
                </a>
              </li>
            ))}
            <NavbarDropdown label={t("Comités")} items={committees} />
            {linksAfter.map((l) => (
              <li key={l.href}>
                <a
                  onClick={() => setOpen(false)}
                  href={l.href}
                 
                >
                  {t(l.label)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
