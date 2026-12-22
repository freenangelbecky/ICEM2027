"use client"

import { useState, useEffect } from "react"
import { AuthShell } from "@/components/auth-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useI18n } from "@/lib/i18n"

export default function LoginPage() {
  const { t } = useI18n()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  // Messages depuis URL (register/confirm-email)
  useEffect(() => {
    const successMsg = searchParams.get("message")
    const errorMsg = searchParams.get("error")
    
    if (successMsg) {
      setMessage(t(decodeURIComponent(successMsg)))
      setTimeout(() => setMessage(""), 8000)
    }
    if (errorMsg) {
      setError(t(decodeURIComponent(errorMsg)))
      setTimeout(() => setError(""), 8000)
    }
  }, [searchParams])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        // Stocke token et user dans localStorage
        localStorage.setItem("token", data.token)
        localStorage.setItem("user", JSON.stringify(data.user))
        
        // Redirige selon rôle
        const role = data.user.role
        if (role === "admin") {
          router.push("/admin/dashboard")
        } else {
          router.push("/participant/dashboard")
        }
      } else {
        // Gère les erreurs spécifiques (email non vérifié, etc.)
        if (data.needsEmailVerification) {
          setError(t("Veuillez confirmer votre email avant de vous connecter."))
        } else {
          setError(t(data.message || "Email ou mot de passe incorrect"))
        }
      }
    } catch (err) {
      setError(t("Erreur de connexion au serveur"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell width="max-w-md">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t("Connexion")}</CardTitle>
          <CardDescription>{t("Accédez à votre espace colloque")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* ✅ MESSAGE SUCCÈS depuis register/confirm */}
          {message && (
            <Alert className="border-green-200 bg-green-50 border-l-4 border-green-500">
              <AlertDescription className="text-green-800 font-medium flex items-center gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                {message}
              </AlertDescription>
            </Alert>
          )}

          {/* ❌ MESSAGE ERREUR depuis register/confirm */}
          {error && (
            <Alert variant="destructive" className="border-red-200 bg-red-50 border-l-4 border-red-500">
              <AlertDescription className="text-red-800 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t("Email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t("votre@email.com")}
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t("Mot de passe")}</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  
                  {t("Connexion...")}
                </>
              ) : (
                t("Se connecter")
              )}
            </Button>
          </form>

          <div className="text-center pt-4">
            <Link
              href="/auth/register"
              className="text-sm text-brand-600 hover:underline"
            >
              
              {t("Pas de compte ? S'inscrire")}
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthShell>
  )
}
