/** @type {import('tailwindcss').Config} */
// Identité visuelle « Changement climatique et modèles durables »
// Palette tirée de la bannière : canopée (vert), rivière (turquoise),
// soleil (ambre) et terre craquelée (argile).
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Tokens shadcn (variables définies dans app/globals.css)
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        // Gris légèrement verdi pour s'accorder à la palette
        gray: {
          50: "#F5F8F7", 100: "#EBF0EE", 200: "#DCE4E1", 300: "#C3CECA", 400: "#93A29D",
          500: "#697975", 600: "#4D5C58", 700: "#3A4743", 800: "#26302D", 900: "#141C19", 950: "#0A0F0D",
        },
        brand: {
          50: "#EEF8F4",
          100: "#D5EFE5",
          200: "#AEDFCB",
          300: "#7CC8AC",
          400: "#47AD8A",
          500: "#1F9170",
          600: "#0F7A5C",
          700: "#0B6247",
          800: "#094E3A",
          900: "#073B2D",
          950: "#04271E",
        },
        sun: { DEFAULT: "#F5A524", soft: "#FDEBC8", deep: "#B7740A" },
        river: { DEFAULT: "#127C94", soft: "#D8EEF3" },
        clay: { DEFAULT: "#B5522A", soft: "#F7E3D8" },
        mist: "#F1F7F4",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        // Le filet qui relie la sécheresse (gauche) à l'avenir durable (droite)
        "transition-strip":
          "linear-gradient(90deg, #C9651F 0%, #F5A524 24%, #1FA3B5 60%, #3FA34D 100%)",
      },
      borderColor: { DEFAULT: "hsl(var(--border))" },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        settle: {
          from: { transform: "scale(1.07)" },
          to: { transform: "scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        settle: "settle 2.2s cubic-bezier(0.2, 0.7, 0.2, 1) both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
