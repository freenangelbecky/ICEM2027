"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Phone, Mail, Globe, Loader } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function LocationPage() {
  const [location, setLocation] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLocation()
  }, [])

  const fetchLocation = async () => {
    try {
      const response = await fetch("/api/public/content/location")
      if (response.ok) {
        const data = await response.json()
        setLocation(data)
      }
    } catch (error) {
      console.error("Erreur:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!location) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Impossible de charger les informations de localisation</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-blue-600 hover:underline mb-4">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Localisation du Colloque</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Informations */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {location.hotelName}
                </CardTitle>
                <CardDescription>{location.city}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Adresse</h4>
                  <p className="text-gray-600">{location.address}</p>
                  <p className="text-gray-600">{location.city}</p>
                </div>

                {location.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <p className="font-semibold">Téléphone</p>
                      <a href={`tel:${location.phone}`} className="text-blue-600 hover:underline">
                        {location.phone}
                      </a>
                    </div>
                  </div>
                )}

                {location.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <p className="font-semibold">Email</p>
                      <a href={`mailto:${location.email}`} className="text-blue-600 hover:underline">
                        {location.email}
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
                        href={location.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Visiter le site
                      </a>
                    </div>
                  </div>
                )}

                {location.description && (
                  <div>
                    <h4 className="font-semibold mb-2">À propos</h4>
                    <p className="text-gray-600">{location.description}</p>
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
                {location.latitude && location.longitude ? (
                  <div className="w-full h-[400px] rounded-lg overflow-hidden">
                    <iframe
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      src={`https://www.google.com/maps/embed/v1/place?q=${location.latitude},${location.longitude}&key=AIzaSyDDwWH5cALiAWs5GgARrKzws3vFUfk5wPk`}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                  </div>
                ) : (
                  <div className="w-full h-[400px] rounded-lg bg-gray-200 flex items-center justify-center">
                    <p className="text-gray-600">Carte non disponible</p>
                  </div>
                )}
                <p className="text-sm text-gray-600 mt-4">
                  Cliquez sur la carte pour obtenir les directions complètes depuis Google Maps
                </p>
                {location.latitude && location.longitude && (
                  <a
                    href={`https://www.google.com/maps/search/${location.latitude},${location.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-4"
                  >
                    <Button>Ouvrir dans Google Maps</Button>
                  </a>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
