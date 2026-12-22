"use client";
import { useEffect, useState } from "react";
import { AuthShell } from "@/components/auth-shell"
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n"

export default function VerifyPage() {
  const { t } = useI18n()
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setStatus("error");
      setMessage(t("Token manquant"));
      return;
    }

    // ✅ Vérifie token
    fetch("/api/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStatus("success");
          setMessage(t("Email vérifié ! Redirection..."));
          setTimeout(() => router.push("/auth/login"), 2000);
        } else {
          setStatus("error");
          setMessage(t(data.error || "Token invalide"));
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage(t("Erreur serveur"));
      });
  }, [searchParams, router]);

  return (
    <AuthShell width="max-w-md">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full mx-4">
        {status === "loading" ? (
          <>
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4"></div>
              <h1 className="text-2xl font-bold text-brand-900 mb-2">{t("Vérification...")}</h1>
              <p className="text-gray-600">{t("Votre email est en cours de validation")}</p>
            </div>
          </>
        ) : status === "success" ? (
          <>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 border-4 border-green-200 border-t-brand-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                ✓
              </div>
              <h1 className="text-2xl font-bold text-brand-600 mb-2">{t("Vérifié !")}</h1>
              <p className="text-gray-600 mb-6">{t("Redirection vers la connexion...")}</p>
              <Button onClick={() => router.push("/auth/login")} className="w-full">
                
                {t("Aller se connecter")}
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 border-4 border-red-200 border-t-red-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                ✕
              </div>
              <h1 className="text-xl font-bold text-red-600 mb-2">{t("Erreur")}</h1>
              <p className="text-gray-600 mb-6">{message}</p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => router.push("/auth/login")} className="flex-1">
                  
                  {t("Se connecter")}
                </Button>
                <Button onClick={() => router.push("/auth/register")} className="flex-1">
                  
                  {t("S'inscrire")}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </AuthShell>
  );
}
