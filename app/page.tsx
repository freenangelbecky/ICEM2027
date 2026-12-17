"use client";
export const dynamic = "force-dynamic";

import { HomeHeader } from "@/components/header";
import { HomeNavbar } from "@/components/home-navbar";
import { HomeFooter } from "@/components/footer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { HeroSection } from "@/components/hero-section";
import { PartnersSection } from "@/components/partners-section";
import {
  AppelCard,
  ImportantDates,
  SpeakersSections,
} from "@/components/conference-sections";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-mist">
      <HomeHeader />
      <HeroSection />
      <HomeNavbar />

      <section className="bg-mist px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-5xl">
          <AppelCard />
        </div>
      </section>

      <ImportantDates />
      <ScrollToTop />
      <SpeakersSections />
      <PartnersSection />
      <HomeFooter />
    </div>
  );
}
