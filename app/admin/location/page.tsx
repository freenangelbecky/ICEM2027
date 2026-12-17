"use client";

import { Navbar } from "@/components/navbar";
import { LocationContent } from "@/components/location-content";

export default function LocationPage() {
  return (
    <div className="min-h-screen bg-mist">
      <Navbar role="admin" />

      <div className="container mx-auto px-4 py-4">
        <h1 className="text-2xl font-bold text-brand-900">
          Localisation du Colloque
        </h1>
      </div>

      <div className="container mx-auto px-4 py-8">
        <LocationContent />
      </div>
    </div>
  );
}
