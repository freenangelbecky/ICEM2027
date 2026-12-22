"use client"

import { useEffect, useState } from "react"
import { AuthShell } from "@/components/auth-shell"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, Loader } from "lucide-react"
import Link from "next/link"
import { useI18n } from "@/lib/i18n"

export default function ConfirmEmailPage() {
  const { t } = useI18n()
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!token) {
      setStatus("error")
      setMessage(t("Token de confirmation manquant"))
      return
    }

    confirmEmail(token)
  }, [token])

  const confirmEmail = async (token: string) => {
    try {
      console.log("[Confirm Email] Vérification du token...")

      const response = await fetch("/api/auth/confirm-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      })

      const data = await response.json()

      if (response.ok) {
        setStatus("success")
        setMessage(t(data.message || "Email confirmé avec succès !"))
        
        // Rediriger vers login après 3 secondes
        setTimeout(() => {
          router.push("/auth/login?message=" + encodeURIComponent("Email confirmé ! Vous pouvez vous connecter."))
        }, 3000)
      } else {
        setStatus("error")
        setMessage(t(data.message || "Erreur lors de la confirmation"))
      }
    } catch (error) {
      console.error("[Confirm Email] Erreur:", error)
      setStatus("error")
      setMessage(t("Erreur de connexion au serveur"))
    }
  }

  return (
    <AuthShell width="max-w-md">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            {status === "loading" && (
              <Loader className="h-16 w-16 animate-spin text-brand-600" />
            )}
            {status === "success" && (
              <CheckCircle className="h-16 w-16 text-brand-600" />
            )}
            {status === "error" && (
              <XCircle className="h-16 w-16 text-red-600" />
            )}
          </div>
          <CardTitle>
            {status === "loading" && t("Confirmation en cours...")}
            {status === "success" && t("Email confirmé !")}
            {status === "error" && t("Erreur de confirmation")}
          </CardTitle>
          <CardDescription className="mt-2">
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          {status === "success" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                
                {t("Vous allez être redirigé vers la page de connexion...")}
              </p>
              <Link href="/auth/login">
                <Button className="w-full">
                  
                  {t("Aller à la connexion")}
                </Button>
              </Link>
            </div>
          )}
          
          {status === "error" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                
                {t("Le lien a peut-être expiré ou est invalide.")}
              </p>
              <div className="flex flex-col gap-2">
                <Link href="/auth/register">
                  <Button variant="outline" className="w-full">
                    
                    {t("Créer un nouveau compte")}
                  </Button>
                </Link>
                <Link href="/auth/login">
                  <Button variant="outline" className="w-full">
                    
                    {t("Retour à la connexion")}
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </AuthShell>
  )
}