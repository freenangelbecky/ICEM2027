"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Flag } from "lucide-react";
import { useI18n } from "@/lib/i18n"

const countryCodes = [
  { name: "Afghanistan", code: "AF", dial: "+93" },
  { name: "Afrique du Sud", code: "ZA", dial: "+27" },
  { name: "Albanie", code: "AL", dial: "+355" },
  { name: "Algérie", code: "DZ", dial: "+213" },
  { name: "Allemagne", code: "DE", dial: "+49" },
  { name: "Andorre", code: "AD", dial: "+376" },
  { name: "Angola", code: "AO", dial: "+244" },
  { name: "Arabie Saoudite", code: "SA", dial: "+966" },
  { name: "Argentine", code: "AR", dial: "+54" },
  { name: "Arménie", code: "AM", dial: "+374" },
  { name: "Australie", code: "AU", dial: "+61" },
  { name: "Autriche", code: "AT", dial: "+43" },
  { name: "Azerbaïdjan", code: "AZ", dial: "+994" },
  { name: "Bahamas", code: "BS", dial: "+1-242" },
  { name: "Bahreïn", code: "BH", dial: "+973" },
  { name: "Bangladesh", code: "BD", dial: "+880" },
  { name: "Barbade", code: "BB", dial: "+1-246" },
  { name: "Belgique", code: "BE", dial: "+32" },
  { name: "Belize", code: "BZ", dial: "+501" },
  { name: "Bénin", code: "BJ", dial: "+229" },
  { name: "Bhoutan", code: "BT", dial: "+975" },
  { name: "Biélorussie", code: "BY", dial: "+375" },
  { name: "Birmanie", code: "MM", dial: "+95" },
  { name: "Bolivie", code: "BO", dial: "+591" },
  { name: "Bosnie-Herzégovine", code: "BA", dial: "+387" },
  { name: "Botswana", code: "BW", dial: "+267" },
  { name: "Brésil", code: "BR", dial: "+55" },
  { name: "Brunei", code: "BN", dial: "+673" },
  { name: "Bulgarie", code: "BG", dial: "+359" },
  { name: "Burkina Faso", code: "BF", dial: "+226" },
  { name: "Burundi", code: "BI", dial: "+257" },
  { name: "Cambodge", code: "KH", dial: "+855" },
  { name: "Cameroun", code: "CM", dial: "+237" },
  { name: "Canada", code: "CA", dial: "+1" },
  { name: "Cap-Vert", code: "CV", dial: "+238" },
  { name: "Chili", code: "CL", dial: "+56" },
  { name: "Chine", code: "CN", dial: "+86" },
  { name: "Chypre", code: "CY", dial: "+357" },
  { name: "Colombie", code: "CO", dial: "+57" },
  { name: "Comores", code: "KM", dial: "+269" },
  { name: "Congo", code: "CG", dial: "+242" },
  { name: "Corée du Nord", code: "KP", dial: "+850" },
  { name: "Corée du Sud", code: "KR", dial: "+82" },
  { name: "Costa Rica", code: "CR", dial: "+506" },
  { name: "Côte d'Ivoire", code: "CI", dial: "+225" },
  { name: "Croatie", code: "HR", dial: "+385" },
  { name: "Cuba", code: "CU", dial: "+53" },
  { name: "Danemark", code: "DK", dial: "+45" },
  { name: "Djibouti", code: "DJ", dial: "+253" },
  { name: "Dominique", code: "DM", dial: "+1-767" },
  { name: "Égypte", code: "EG", dial: "+20" },
  { name: "Émirats Arabes Unis", code: "AE", dial: "+971" },
  { name: "Équateur", code: "EC", dial: "+593" },
  { name: "Érythrée", code: "ER", dial: "+291" },
  { name: "Espagne", code: "ES", dial: "+34" },
  { name: "Estonie", code: "EE", dial: "+372" },
  { name: "Eswatini", code: "SZ", dial: "+268" },
  { name: "États-Unis", code: "US", dial: "+1" },
  { name: "Éthiopie", code: "ET", dial: "+251" },
  { name: "Fidji", code: "FJ", dial: "+679" },
  { name: "Finlande", code: "FI", dial: "+358" },
  { name: "France", code: "FR", dial: "+33" },
  { name: "Gabon", code: "GA", dial: "+241" },
  { name: "Gambie", code: "GM", dial: "+220" },
  { name: "Géorgie", code: "GE", dial: "+995" },
  { name: "Ghana", code: "GH", dial: "+233" },
  { name: "Grèce", code: "GR", dial: "+30" },
  { name: "Grenade", code: "GD", dial: "+1-473" },
  { name: "Guatemala", code: "GT", dial: "+502" },
  { name: "Guinée", code: "GN", dial: "+224" },
  { name: "Guinée équatoriale", code: "GQ", dial: "+240" },
  { name: "Guinée-Bissau", code: "GW", dial: "+245" },
  { name: "Guyana", code: "GY", dial: "+592" },
  { name: "Haïti", code: "HT", dial: "+509" },
  { name: "Honduras", code: "HN", dial: "+504" },
  { name: "Hongrie", code: "HU", dial: "+36" },
  { name: "Inde", code: "IN", dial: "+91" },
  { name: "Indonésie", code: "ID", dial: "+62" },
  { name: "Irak", code: "IQ", dial: "+964" },
  { name: "Iran", code: "IR", dial: "+98" },
  { name: "Irlande", code: "IE", dial: "+353" },
  { name: "Islande", code: "IS", dial: "+354" },
  { name: "Israël", code: "IL", dial: "+972" },
  { name: "Italie", code: "IT", dial: "+39" },
  { name: "Jamaïque", code: "JM", dial: "+1-876" },
  { name: "Japon", code: "JP", dial: "+81" },
  { name: "Jordanie", code: "JO", dial: "+962" },
  { name: "Kazakhstan", code: "KZ", dial: "+7" },
  { name: "Kenya", code: "KE", dial: "+254" },
  { name: "Kirghizistan", code: "KG", dial: "+996" },
  { name: "Kiribati", code: "KI", dial: "+686" },
  { name: "Koweït", code: "KW", dial: "+965" },
  { name: "Laos", code: "LA", dial: "+856" },
  { name: "Lesotho", code: "LS", dial: "+266" },
  { name: "Lettonie", code: "LV", dial: "+371" },
  { name: "Liban", code: "LB", dial: "+961" },
  { name: "Libéria", code: "LR", dial: "+231" },
  { name: "Libye", code: "LY", dial: "+218" },
  { name: "Liechtenstein", code: "LI", dial: "+423" },
  { name: "Lituanie", code: "LT", dial: "+370" },
  { name: "Luxembourg", code: "LU", dial: "+352" },
  { name: "Macédoine du Nord", code: "MK", dial: "+389" },
  { name: "Madagascar", code: "MG", dial: "+261" },
  { name: "Malaisie", code: "MY", dial: "+60" },
  { name: "Malawi", code: "MW", dial: "+265" },
  { name: "Maldives", code: "MV", dial: "+960" },
  { name: "Mali", code: "ML", dial: "+223" },
  { name: "Malte", code: "MT", dial: "+356" },
  { name: "Maroc", code: "MA", dial: "+212" },
  { name: "Maurice", code: "MU", dial: "+230" },
  { name: "Mauritanie", code: "MR", dial: "+222" },
  { name: "Mexique", code: "MX", dial: "+52" },
  { name: "Micronésie", code: "FM", dial: "+691" },
  { name: "Moldavie", code: "MD", dial: "+373" },
  { name: "Monaco", code: "MC", dial: "+377" },
  { name: "Mongolie", code: "MN", dial: "+976" },
  { name: "Monténégro", code: "ME", dial: "+382" },
  { name: "Mozambique", code: "MZ", dial: "+258" },
  { name: "Namibie", code: "NA", dial: "+264" },
  { name: "Nauru", code: "NR", dial: "+674" },
  { name: "Népal", code: "NP", dial: "+977" },
  { name: "Nicaragua", code: "NI", dial: "+505" },
  { name: "Niger", code: "NE", dial: "+227" },
  { name: "Nigéria", code: "NG", dial: "+234" },
  { name: "Norvège", code: "NO", dial: "+47" },
  { name: "Nouvelle-Zélande", code: "NZ", dial: "+64" },
  { name: "Oman", code: "OM", dial: "+968" },
  { name: "Ouganda", code: "UG", dial: "+256" },
  { name: "Ouzbékistan", code: "UZ", dial: "+998" },
  { name: "Pakistan", code: "PK", dial: "+92" },
  { name: "Palaos", code: "PW", dial: "+680" },
  { name: "Palestine", code: "PS", dial: "+970" },
  { name: "Panama", code: "PA", dial: "+507" },
  { name: "Papouasie-Nouvelle-Guinée", code: "PG", dial: "+675" },
  { name: "Paraguay", code: "PY", dial: "+595" },
  { name: "Pays-Bas", code: "NL", dial: "+31" },
  { name: "Pérou", code: "PE", dial: "+51" },
  { name: "Philippines", code: "PH", dial: "+63" },
  { name: "Pologne", code: "PL", dial: "+48" },
  { name: "Portugal", code: "PT", dial: "+351" },
  { name: "Qatar", code: "QA", dial: "+974" },
  { name: "République Centrafricaine", code: "CF", dial: "+236" },
  { name: "République Démocratique du Congo", code: "CD", dial: "+243" },
  { name: "République Dominicaine", code: "DO", dial: "+1-809" },
  { name: "République Tchèque", code: "CZ", dial: "+420" },
  { name: "Roumanie", code: "RO", dial: "+40" },
  { name: "Royaume-Uni", code: "GB", dial: "+44" },
  { name: "Russie", code: "RU", dial: "+7" },
  { name: "Rwanda", code: "RW", dial: "+250" },
  { name: "Saint-Kitts-et-Nevis", code: "KN", dial: "+1-869" },
  { name: "Saint-Vincent-et-les-Grenadines", code: "VC", dial: "+1-784" },
  { name: "Sainte-Lucie", code: "LC", dial: "+1-758" },
  { name: "Salvador", code: "SV", dial: "+503" },
  { name: "Samoa", code: "WS", dial: "+685" },
  { name: "São Tomé-et-Principe", code: "ST", dial: "+239" },
  { name: "Sénégal", code: "SN", dial: "+221" },
  { name: "Serbie", code: "RS", dial: "+381" },
  { name: "Seychelles", code: "SC", dial: "+248" },
  { name: "Sierra Leone", code: "SL", dial: "+232" },
  { name: "Singapour", code: "SG", dial: "+65" },
  { name: "Slovaquie", code: "SK", dial: "+421" },
  { name: "Slovénie", code: "SI", dial: "+386" },
  { name: "Somalie", code: "SO", dial: "+252" },
  { name: "Soudan", code: "SD", dial: "+249" },
  { name: "Soudan du Sud", code: "SS", dial: "+211" },
  { name: "Sri Lanka", code: "LK", dial: "+94" },
  { name: "Suède", code: "SE", dial: "+46" },
  { name: "Suisse", code: "CH", dial: "+41" },
  { name: "Suriname", code: "SR", dial: "+597" },
  { name: "Syrie", code: "SY", dial: "+963" },
  { name: "Tadjikistan", code: "TJ", dial: "+992" },
  { name: "Tanzanie", code: "TZ", dial: "+255" },
  { name: "Tchad", code: "TD", dial: "+235" },
  { name: "Thaïlande", code: "TH", dial: "+66" },
  { name: "Timor oriental", code: "TL", dial: "+670" },
  { name: "Togo", code: "TG", dial: "+228" },
  { name: "Tonga", code: "TO", dial: "+676" },
  { name: "Trinité-et-Tobago", code: "TT", dial: "+1-868" },
  { name: "Tunisie", code: "TN", dial: "+216" },
  { name: "Turkménistan", code: "TM", dial: "+993" },
  { name: "Turquie", code: "TR", dial: "+90" },
  { name: "Tuvalu", code: "TV", dial: "+688" },
  { name: "Ukraine", code: "UA", dial: "+380" },
  { name: "Uruguay", code: "UY", dial: "+598" },
  { name: "Vanuatu", code: "VU", dial: "+678" },
  { name: "Vatican", code: "VA", dial: "+39" },
  { name: "Venezuela", code: "VE", dial: "+58" },
  { name: "Viêt Nam", code: "VN", dial: "+84" },
  { name: "Yémen", code: "YE", dial: "+967" },
  { name: "Zambie", code: "ZM", dial: "+260" },
  { name: "Zimbabwe", code: "ZW", dial: "+263" }
];

interface PhoneInputProps {
  value?: string;
  onChange: (value: string) => void;
  required?: boolean;
  defaultCountryCode?: string;
}

export function PhoneInput({
  value = "",
  onChange,
  required = false,
  defaultCountryCode = "+216",
}: PhoneInputProps) {
  const { t, lang } = useI18n()
  const regionNames = new Intl.DisplayNames([lang], { type: "region" })
  const nameOf = (country: { name: string; code: string }) => {
    if (lang === "fr") return country.name
    try { return regionNames.of(country.code) || country.name } catch { return country.name }
  }
  const [countryCode, setCountryCode] = useState(defaultCountryCode);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [search, setSearch] = useState(""); // ✅ Recherche

  // Initialiser depuis value
  useEffect(() => {
    if (value) {
      const country = countryCodes.find((c) => value.startsWith(c.dial));
      if (country) {
        setCountryCode(country.dial);
        setPhoneNumber(value.replace(country.dial, "").trim());
      }
    }
  }, [value]);

  const filteredCountries = countryCodes.filter((country) =>
    (country.name.toLowerCase().includes(search.toLowerCase()) ||
      nameOf(country).toLowerCase().includes(search.toLowerCase())) ||
    country.dial.includes(search) ||
    country.code.toLowerCase().includes(search.toLowerCase())
  );

  const handleCountryChange = (newCode: string) => {
    setCountryCode(newCode);
    setSearch(""); // ✅ Reset recherche
    onChange(`${newCode} ${phoneNumber}`.trim());
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPhone = e.target.value;
    setPhoneNumber(newPhone);
    onChange(`${countryCode} ${newPhone}`.trim());
  };

  return (
    <div className="flex gap-2">
      <Select value={countryCode} onValueChange={handleCountryChange}>
        <SelectTrigger className="w-[180px] bg-white">
          <SelectValue placeholder={t("Sélectionner...")} />
        </SelectTrigger>

        {/* ✅ RECHERCHE + LISTE FILTREE */}
        <SelectContent className="bg-white max-h-80 p-1.5">
          {/* Barre de recherche */}
          <div className="px-3 pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("Rechercher (Tunisie, FR...)")}
                className="pl-10 pr-4 py-2 text-xs h-9 w-full bg-gray-50 border-gray-200 focus:border-brand-500"
              />
            </div>
          </div>

          {/* ✅ Liste filtrée */}
          <div className="max-h-60 overflow-y-auto">
            {filteredCountries.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-gray-500">
                
                {t("Aucun pays trouvé")}
              </div>
            ) : (
              filteredCountries.map((country) => (
                <SelectItem key={country.code} value={country.dial}>
                  <div className="flex items-center gap-2 p-1.5">
                    <img
                      src={`https://flagcdn.com/w20/${country.code.toLowerCase()}.png`}
                      alt={nameOf(country)}
                      className="w-5 h-4 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-mono text-sm">{country.dial}</span>
                      <span className="text-xs text-gray-600 ml-2">
                        {country.code}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 truncate ml-1">
                      {nameOf(country)}
                    </span>
                  </div>
                </SelectItem>
              ))
            )}
          </div>
        </SelectContent>
      </Select>

      <Input
        type="tel"
        value={phoneNumber}
        onChange={handlePhoneChange}
        placeholder={t("XX XXX XXX")}
        required={required}
        className="flex-1"
      />
    </div>
  );
}
