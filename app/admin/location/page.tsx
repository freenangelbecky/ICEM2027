"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MapPin, Phone, Mail, Globe, Loader } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { AdminNavbar } from "@/components/admin-navbar";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function LocationPage() {
  const [location, setLocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLocation();
  }, []);

  const fetchLocation = async () => {
    try {
      const response = await fetch("/api/public/content/location");
      if (response.ok) {
        const data = await response.json();
        setLocation(data);
      }
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!location) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Impossible de charger les informations de localisation</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />

      
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Localisation du Colloque
          </h1>
        </div>
     
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Informations */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Royal Karthago Djerba
                </CardTitle>
                <CardDescription>Djerba, Tunisie</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Adresse</h4>
                  <p className="text-gray-600">
                    Royal Karthago B.P. 125 4116 Midoun, Aghīr - Djerba -
                    Tunisia
                  </p>
                </div>

                {location.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <p className="font-semibold">Téléphone</p>
                      <a
                        href={`tel:${+21675751000}`}
                        className="text-blue-600 hover:underline"
                      >
                        +216 75 751 000
                      </a>
                    </div>
                  </div>
                )}

                {location.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <p className="font-semibold">Email</p>
                      <a
                        href={`mailto:${"contact@royalkarthago.com"}`}
                        className="text-blue-600 hover:underline"
                      >
                        contact@royalkarthago.com
                      </a>
                    </div>
                  </div>
                )}

                {location.website && (
                  <div className="flex items-start gap-3">
                    <Globe className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <p className="font-semibold">Site web</p>
                      <a
                        href={"https://www.royalkarthago.com/fr"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Visiter le site
                      </a>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Carte */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Localisation sur la carte</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="w-full h-[400px] rounded-lg overflow-hidden">
                  <iframe
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=11.03,33.77,11.05,33.78&marker=33.77862148112704,11.04110146695714`}
                  ></iframe>
                </div>
                <br />
                <a
                  href={`https://www.openstreetmap.org/?mlat=33.77862148112704&mlon=11.04110146695714#map=15/33.7786/11.0411`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button>Ouvrir dans OpenStreetMap</Button>
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
