"use client";

import React, { useState, useEffect } from "react";
import { AuthShell } from "@/components/auth-shell"
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/phone-input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CountrySelector } from "@/components/country-selector";
import { useI18n } from "@/lib/i18n"

export default function RegisterPage() {
  const { t } = useI18n()
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    confirmPassword: "",
    pays: "",
    institution: "",
    titre: "",
    telephone: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Messages depuis URL (confirm-email, erreurs)
  useEffect(() => {
    const successMsg = searchParams.get("message");
    const errorMsg = searchParams.get("error");

    if (successMsg) {
      setMessage(t(decodeURIComponent(successMsg)));
      setTimeout(() => setMessage(""), 6000);
    }
    if (errorMsg) {
      setError(t(decodeURIComponent(errorMsg)));
      setTimeout(() => setError(""), 6000);
    }
  }, [searchParams]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError(t("Les mots de passe ne correspondent pas"));
      setLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setError(t("Le mot de passe doit contenir au moins 8 caractères"));
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(
          t("✅ Inscription réussie ! Vérifiez votre boîte mail (aussi dossier spam/promotions).")
        );
        // Auto-redirect après 5s
        setTimeout(() => {
          router.push("/auth/login");
        }, 5000);
      } else {
        setError(t(data.message || "Erreur lors de l'inscription"));
      }
    } catch (err) {
      setError(t("Erreur de connexion au serveur"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell width="max-w-2xl">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t("Inscription")}</CardTitle>
          <CardDescription>
            
            {t("Créez votre compte pour participer au colloque")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Messages succès */}
          {message && (
            <Alert className="mb-4 border-green-200 bg-green-50 border-l-4 border-green-500">
              <AlertDescription className="text-green-800 font-medium flex items-center gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                {message}
              </AlertDescription>
            </Alert>
          )}

          {/* Messages erreur */}
          {error && (
            <Alert
              variant="destructive"
              className="mb-4 border-red-200 bg-red-50 border-l-4 border-red-500"
            >
              <AlertDescription className="text-red-800 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nom">{t("Nom *")}</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => handleChange("nom", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prenom">{t("Prénom *")}</Label>
                <Input
                  id="prenom"
                  value={formData.prenom}
                  onChange={(e) => handleChange("prenom", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t("Email *")}</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">{t("Mot de passe *")}</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">
                  
                  {t("Confirmer le mot de passe *")}
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    handleChange("confirmPassword", e.target.value)
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="institution">{t("Institution *")}</Label>
              <Input
                id="institution"
                value={formData.institution}
                onChange={(e) => handleChange("institution", e.target.value)}
                required
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("Pays *")}</Label>
                <CountrySelector
                  value={formData.pays}
                  onValueChange={(value) => handleChange("pays", value)}
                  required
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="titre">{t("Titre/Fonction")}</Label>
                <Select onValueChange={(value) => handleChange("titre", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("Sélectionnez votre titre")} />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="Enseignant-Chercheur">
                      
                      {t("Enseignant-Chercheur")}
                    </SelectItem>
                    <SelectItem value="Doctorant">{t("Doctorant")}</SelectItem>
                    <SelectItem value="Étudiant">{t("Étudiant")}</SelectItem>
                    <SelectItem value="Professionnel">{t("Professionnel")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="telephone">{t("Téléphone/WhatsApp *")}{" "}<span className="text-xs">{t("(utilisez les flèches ↑↓)")}</span></Label>
                <PhoneInput
                  value={formData.telephone}
                  onChange={(value) => handleChange("telephone", value)}
                  required
                  defaultCountryCode="+216"
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t("Inscription en cours...") : t("S'inscrire")}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              
              {t("Déjà un compte ?")}{" "}
              <Link
                href="/auth/login"
                className="text-brand-600 hover:underline"
              >
                
                {t("Se connecter")}
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
