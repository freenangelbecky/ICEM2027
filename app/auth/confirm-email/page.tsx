"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, AlertCircle, Loader2, Mail } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

export default function ConfirmEmailPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    // L'API confirm-email redirige directement vers login
    // Cette page sert juste d'intermédiaire si erreur
    const token = searchParams.get("token")
    const success = searchParams.get("success")
    
    if (success) {
      setStatus("success")
      setMessage("Email confirmé ! Redirection...")
      setTimeout(() => router.push("/auth/login"), 2000)
      return
    }

    if (!token) {
      setStatus("error")
      setMessage("Lien invalide - Token manquant")
      return
    }

    // Auto-redirect vers API si token présent
    window.location.href = `/api/auth/confirm-email?token=${token}`
  }, [router, searchParams])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <CardTitle>Vérification de votre email</CardTitle>
            <CardDescription>Confirmation en cours...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {status === "success" ? (
            <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          ) : (
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          )}
          <CardTitle>{status === "success" ? "Email confirmé !" : "Erreur de confirmation"}</CardTitle>
          <CardDescription>
            {status === "success" 
              ? "Votre adresse email est vérifiée. Redirection vers la connexion."
              : message || "Le lien de confirmation est invalide ou expiré."
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          {status === "success" ? (
            <Button className="w-full" onClick={() => router.push("/auth/login")}>
              Aller à la connexion
            </Button>
          ) : (
            <>
              <Alert variant="destructive" className="border-red-200">
                <AlertDescription className="text-red-800">
                  {message || "Lien invalide ou expiré"}
                </AlertDescription>
              </Alert>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => router.push("/auth/register")}>
                  Nouvelle inscription
                </Button>
                <Button onClick={() => router.push("/auth/login")}>
                  Se connecter
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
