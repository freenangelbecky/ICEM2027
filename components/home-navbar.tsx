// components/home-navbar.tsx
"use client";

import { useState } from "react";
import { NavbarDropdown } from "./navbar-dropdown";


export function HomeNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-center h-14">
          {/* Desktop menu */}
          <ul className="hidden md:flex gap-6 text-sm md:text-base text-green-600 font-medium">
            <li>
              <a href="/#appel" className="hover:text-blue-900">
                Appel à communications
              </a>
            </li>
            <li>
              <a href="/#dates" className="hover:text-blue-900">
                Dates importantes
              </a>
            </li>
            <li>
              <a href="/#invite" className="hover:text-blue-900">
                Invité d'honneur
              </a>
            </li>
            <li>
              <a href="/#invites" className="hover:text-blue-900">
                Keynote speakers
              </a>
            </li>
            <NavbarDropdown
              label="Comités"
              items={[
                { label: "Comité scientifique", href: "comites#scientifique" },
                {
                  label: "Comité d'organisation",
                  href: "comites#organisation",
                },
              ]}
            />
            <li>
              <a href="/program-public" className="hover:text-blue-900 text-red-600">
                Programme
              </a>
            </li>
            <li>
              <a href="/destination#gallerie" className="hover:text-blue-900">
                Destination Djerba
              </a>
            </li>
            <li>
              <a href="/archives#title" className="hover:text-blue-900">
                Anciennes éditions
              </a>
            </li>
          </ul>

          {/* Mobile toggle button */}
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            className="md:hidden absolute right-4 w-8 h-8"
          >
            <span
              className={`absolute left-0 top-2 w-full h-0.5 bg-green-600 transition-all duration-300
      ${open ? "rotate-45 top-3.5" : ""}`}
            />
            <span
              className={`absolute left-0 top-3.5 w-full h-0.5 bg-green-600 transition-all duration-300
      ${open ? "opacity-0" : ""}`}
            />
            <span
              className={`absolute left-0 top-5 w-full h-0.5 bg-green-600 transition-all duration-300
      ${open ? "-rotate-45 top-3.5" : ""}`}
            />
          </button>
        </div>

        {/* Mobile menu */}
        <div
          className={`md:hidden transition-all duration-300 ease-in-out overflow-hidden
          ${open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}
        >
          <ul className="flex flex-col gap-4 py-4 text-sm text-green-600 font-medium">
            <li>
              <a
                onClick={() => setOpen(false)}
                href="#appel"
                className="hover:text-blue-900"
              >
                Appel à communications
              </a>
            </li>
            <li>
              <a
                onClick={() => setOpen(false)}
                href="#dates"
                className="hover:text-blue-900"
              >
                Dates importantes
              </a>
            </li>
            <li>
              <a
                onClick={() => setOpen(false)}
                href="#invite"
                className="hover:text-blue-900"
              >
                Invité d'honneur
              </a>
            </li>
            <li>
              <a
                onClick={() => setOpen(false)}
                href="#invites"
                className="hover:text-blue-900"
              >
                Keynote speakers
              </a>
            </li>
            <NavbarDropdown
              label="Comités"
              items={[
                { label: "Comité scientifique", href: "comites#scientifique" },
                {
                  label: "Comité d'organisation",
                  href: "comites#organisation",
                },
              ]}
            />
            <li>
              <a
                onClick={() => setOpen(false)}
                href="destination"
                className="hover:text-blue-900"
              >
                Destination Djerba
              </a>
            </li>
            <li>
              <a
                onClick={() => setOpen(false)}
                href="archives/"
                className="hover:text-blue-900"
              >
                Anciennes éditions
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
