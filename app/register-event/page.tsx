"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Calendar, AlertCircle, Loader } from "lucide-react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import AuthGuard from "@/components/authguard"
import { PaymentModal } from "@/components/payment-modal"
import { useI18n } from "@/lib/i18n"

type TypeKey = "Enseignant-Chercheur" | "Doctorant" | "Professionnel"

type Tarif = {
  description: string
  prixResident: number
  prixNonResident: number
}

const tarifs: Record<TypeKey, Tarif> = {
  "Enseignant-Chercheur": {
    description: "Enseignant-Chercheur",
    prixResident: 700,
    prixNonResident: 300,
  },
  Doctorant: {
    description: "Doctorant",
    prixResident: 500,
    prixNonResident: 200,
  },
  Professionnel: {
    description: "Professionnel",
    prixResident: 750,
    prixNonResident: 400,
  },
}

const tarifAccompagnateur = {
  prixResident: 350,
  prixNonResident: 150,
}

// Supplément chambre single (double incluse dans le tarif de base)
const supplementChambreSingle = {
  prixResident: 150, // DT
  prixNonResident: 30, // €
}

export default function RegisterEventPage() {
  const { t, c } = useI18n()
  const [typeParticipation, setTypeParticipation] = useState<TypeKey | "">("")
  const [isResident, setIsResident] = useState<"resident" | "nonResident">("resident")
  const [hasAccompanists, setHasAccompanists] = useState(false)
  const [numAccompanistsA, setNumAccompanistsA] = useState(0)
  const [numAccompanistsE, setNumAccompanistsE] = useState(0)

  // Chambre: double par défaut
  const [roomType, setRoomType] = useState<"double" | "single">("double")

  const [checkingAccess, setCheckingAccess] = useState(true)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [registrationRejected, setRegistrationRejected] = useState(false)
  
  // Modal de paiement
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [registrationId, setRegistrationId] = useState("")
  
  const router = useRouter()

  useEffect(() => {
    checkAccessStatus()
  }, [])

  // Contrainte: chambre single => pas d'accompagnants
  useEffect(() => {
    if (roomType === "single") {
      if (hasAccompanists) setHasAccompanists(false)
      if (numAccompanistsA !== 0) setNumAccompanistsA(0)
      if (numAccompanistsE !== 0) setNumAccompanistsE(0)
    }
  }, [roomType])

  // Contrainte inverse: si accompagnants => chambre double
  useEffect(() => {
    if (hasAccompanists && roomType !== "double") {
      setRoomType("double")
    }
  }, [hasAccompanists])

  const checkAccessStatus = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        router.push("/auth/login")
        return
      }
    } catch (error) {
      console.error("Erreur:", error)
      setError(t("Erreur de vérification d'accès"))
    } finally {
      setCheckingAccess(false)
    }
  }

  const getSelectedMontant = () => {
    if (!typeParticipation) return 0
    const tarif = tarifs[typeParticipation]
    const participationPrice = isResident === "resident" ? tarif.prixResident : tarif.prixNonResident

    const accompagnistsPrice =
      (hasAccompanists
        ? numAccompanistsA *
          (isResident === "resident" ? tarifAccompagnateur.prixResident : tarifAccompagnateur.prixNonResident)
        : 0) +
      (hasAccompanists
        ? numAccompanistsE *
          (isResident === "resident"
            ? tarifAccompagnateur.prixResident * 0.5
            : tarifAccompagnateur.prixNonResident * 0.5)
        : 0)

    const singleSupplement =
      roomType === "single"
        ? isResident === "resident"
          ? supplementChambreSingle.prixResident
          : supplementChambreSingle.prixNonResident
        : 0

    return participationPrice + accompagnistsPrice + singleSupplement
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!typeParticipation) {
      setError(t("Veuillez sélectionner un type de participation"))
      setLoading(false)
      return
    }

    // Sécurité: single => sans accompagnants
    const effectiveHasAccompanists = roomType === "single" ? false : hasAccompanists
    const effectiveNumAccompanistsA = roomType === "single" ? 0 : numAccompanistsA
    const effectiveNumAccompanistsE = roomType === "single" ? 0 : numAccompanistsE

    if (effectiveHasAccompanists && effectiveNumAccompanistsA === 0 && effectiveNumAccompanistsE === 0) {
      setError(t("Veuillez spécifier le nombre d'accompagnants"))
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem("token")
      const montant = getSelectedMontant()

      const response = await fetch("/api/participant/registration/init", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          typeParticipation,
          isResident: isResident === "resident",
          montant,
          hasAccompanists: effectiveHasAccompanists,
          numAccompanistsA: effectiveNumAccompanistsA,
          numAccompanistsE: effectiveNumAccompanistsE,
          roomType,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        const registrationId = data.registration.id
        setRegistrationId(registrationId)
        setShowPaymentModal(true)
      } else {
        setError(t(data.message || "Erreur lors de l'inscription"))
        setLoading(false)
      }
    } catch (err) {
      console.error("Erreur:", err)
      setError(t("Erreur de connexion au serveur"))
      setLoading(false)
    }
  }

  if (checkingAccess) {
    return (
      <div className="min-h-screen bg-mist py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">{t("Vérification de votre accès...")}</p>
        </div>
      </div>
    )
  }

  const renderTypeCards = () => (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <Button
          type="button"
          variant={isResident === "resident" ? "default" : "outline"}
          className="flex-1"
          onClick={() => setIsResident("resident")}
        >
          
          {t("Résident tunisien (DT)")}
        </Button>
        <Button
          type="button"
          variant={isResident === "nonResident" ? "default" : "outline"}
          className="flex-1"
          onClick={() => setIsResident("nonResident")}
        >
          
          {t("Non-résident (€)")}
        </Button>
      </div>

      <h3 className="font-semibold">{t("Type de participation")}</h3>
      <div className="grid gap-4">
        {Object.entries(tarifs).map(([key, tarif]) => {
          const typedKey = key as TypeKey
          const selected = typeParticipation === typedKey
          const price = isResident === "resident" ? tarif.prixResident : tarif.prixNonResident
          return (
            <div
              key={key}
              className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                selected ? "border-brand-500 bg-brand-50" : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => setTypeParticipation(typedKey)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-medium">{t(tarif.description)}</h4>
                </div>
                <Badge variant="outline" className="text-lg font-semibold">
                  {isResident === "resident" ? `${price} DT` : `${price} €`}
                </Badge>
              </div>
            </div>
          )
        })}
      </div>

      <div className="border-t pt-4 mt-6">
        <h3 className="font-semibold mb-3">{t("Chambre")}</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            type="button"
            variant={roomType === "double" ? "default" : "outline"}
            className="flex-1"
            onClick={() => setRoomType("double")}
          >
            
            {t("Chambre double (partagée avec un(e) autre participant(e))")}
          </Button>
          <Button
            type="button"
            variant={roomType === "single" ? "default" : "outline"}
            className="flex-1"
            onClick={() => {
              setHasAccompanists(false)
              setNumAccompanistsA(0)
              setNumAccompanistsE(0)
              setRoomType("single")
            }}
          >
            
            {t("Chambre single (+")}
            {isResident === "resident"
              ? `${supplementChambreSingle.prixResident} DT`
              : `${supplementChambreSingle.prixNonResident} €`}
            )
          </Button>
        </div>
      </div>

      <div className="border-t pt-4 mt-6">
        <h3 className="font-semibold mb-3">{t("Accompagnants")}</h3>
        <div className="flex flex-col gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasAccompanists}
              disabled={roomType === "single"}
              onChange={(e) => {
                setHasAccompanists(e.target.checked)
                if (!e.target.checked) {
                  setNumAccompanistsA(0)
                  setNumAccompanistsE(0)
                }
              }}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm">{t("Seriez-vous accompagné? (Cochez la case si oui)")}</span>
          </label>

          {roomType === "single" && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded text-sm">
              <p className="text-amber-800 font-medium mb-1">{t("ℹ️ Information :")}</p>
              <p className="text-amber-700">{t("En chambre single, les accompagnants ne sont pas autorisés.")}</p>
            </div>
          )}

          {hasAccompanists && (
            <div className="bg-gray-50 p-4 rounded-lg space-y-4">
              <div className="p-3 bg-white rounded border-l-4 border-brand-500">
                <p className="text-sm font-medium text-gray-800 mb-1">{t("Tarif par accompagnant:")}</p>
                <p className="text-lg font-bold text-brand-600">
                  {isResident === "resident"
                    ? `${tarifAccompagnateur.prixResident} DT`
                    : `${tarifAccompagnateur.prixNonResident} €`}
                </p>
                <p className="mt-1 text-xs text-gray-600">{t("Sans les documents de la conférence")}</p>
              </div>

              <div className="flex flex-col gap-2 p-3 bg-white rounded border">
                <label htmlFor="accompagnistsAdult" className="text-sm font-medium text-gray-700">
                  
                  {t("Nombre d'accompagnants adultes:")}
                </label>
                <select
                  id="accompagnistsAdult"
                  value={numAccompanistsA}
                  onChange={(e) => setNumAccompanistsA(Math.max(0, Number.parseInt(e.target.value) || 0))}
                  className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                >
                  <option value={0}>0</option>
                  {Array.from({ length: 2 }, (_, i) => i + 1).map((num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2 p-3 bg-white rounded border">
                <label htmlFor="accompagnistsEnfant" className="text-sm font-medium text-gray-700">
                  
                  {t("Nombre d'accompagnants enfants (moins de 12 ans):")}
                </label>
                <select
                  id="accompagnistsEnfant"
                  value={numAccompanistsE}
                  onChange={(e) => setNumAccompanistsE(Math.max(0, Number.parseInt(e.target.value) || 0))}
                  className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                >
                  <option value={0}>0</option>
                  {Array.from({ length: 2 }, (_, i) => i + 1).map((num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-sm">
                <p className="text-amber-800 font-medium mb-1">{t("💡 Réduction enfants :")}</p>
                <p className="text-amber-700">
                  
                  {t("Les enfants de moins de 12 ans bénéficient d'une réduction de 50% sur le tarif adulte.")}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const total = getSelectedMontant()
  const totalLabel = isResident === "resident" ? `${total} DT` : `${total} €`

  if (registrationRejected) {
    return (
      <div className="min-h-screen bg-mist py-8 px-4">
        <Navbar role="participant" />
        <div className="container mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{t("Inscription au Colloque")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className="border-red-200 bg-red-50 mb-6">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  
                  {t("Votre inscription précédente a été rejetée. Vous pouvez réessayer de nouveau.")}
                </AlertDescription>
              </Alert>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {renderTypeCards()}

                <div className="border-t pt-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-semibold">{t("Total à payer:")}</span>
                    <span className="text-2xl font-bold text-brand-600">{totalLabel}</span>
                  </div>

                  <Button type="submit" className="w-full" disabled={loading || !typeParticipation}>
                    {loading ? (
                      <>
                        <Loader className="h-4 w-4 mr-2 animate-spin" />
                        
                        {t("Traitement...")}
                      </>
                    ) : (
                      t("Continuer vers le paiement")
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-mist">
        <Navbar role="participant" />
        
        {/* Modal de paiement */}
        <PaymentModal
          isOpen={showPaymentModal}
          registrationId={registrationId}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            setShowPaymentModal(false)
            router.push("/participant/dashboard")
          }}
        />
        
        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>{t("Détails de l'inscription")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                      <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    {renderTypeCards()}

                    <div className="border-t pt-6">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-semibold">{t("Total à payer:")}</span>
                        <span className="text-2xl font-bold text-brand-600">{totalLabel}</span>
                      </div>

                      <Button type="submit" className="w-full" disabled={loading || !typeParticipation}>
                        {loading ? (
                          <>
                            <Loader className="h-4 w-4 mr-2 animate-spin" />
                            
                            {t("Traitement...")}
                          </>
                        ) : (
                          t("Continuer vers le paiement")
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    
                    {t("Informations")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold">{t("Dates")}</h4>
                    <p className="text-gray-600">{c.dates}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">{t("Lieu")}</h4>
                    <p className="text-gray-600">{c.lieuVille}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    
                    {t("Processus")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm space-y-2">
                    <p>
                      ✓ <strong>{t("Étape 1:")}</strong> {" "}{t("Choisir le type de participation")}
                    </p>
                    <p>
                      → <strong>{t("Étape 2:")}</strong> {" "}{t("Uploader la preuve du paiement")}
                    </p>
                    <p>
                      → <strong>{t("Étape 3:")}</strong> {" "}{t("Validation par l'admin")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
