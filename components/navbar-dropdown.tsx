// components/navbar/navbar-dropdown.tsx - DESIGN LIEN NATUREL
"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n"

interface NavbarDropdownProps {
  label: string;
  href?: string; // ✅ Optionnel : lien principal
  items: Array<{
    label: string;
    href: string;
  }>;
}

export function NavbarDropdown({ label, href, items }: NavbarDropdownProps) {
  const { t } = useI18n()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* ✅ Style identique aux autres liens */}
        <a
          href={href}
          className="inline-flex items-center gap-1 text-brand-800 hover:text-brand-950 text-sm md:text-base font-medium transition-colors cursor-pointer"
        >
          {label}
          <ChevronDown className="h-3 w-3 transition-transform group-data-[state=open]:rotate-180" />
        </a>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent
        align="start"
        sideOffset={4}
        className="bg-white border border-brand-100 shadow-lg rounded-lg min-w-[220px] py-1 mt-1"
      >
        {items.map((item) => (
          <DropdownMenuItem key={item.href} asChild>
            <Link
              href={item.href}
              className="w-full px-4 py-2 text-sm text-brand-900 hover:bg-brand-50 hover:text-brand-950 rounded-md font-medium"
            >
              {t(item.label)}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
