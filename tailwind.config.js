/** @type {import('tailwindcss').Config} */
// Identité visuelle « Changement climatique et modèles durables »
// Palette dominante : orange et nuances chaudes (ambre, argile) + accent rivière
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
        // Gris chauds accordés à l'orange
        gray: {
          50: "#FAF7F5", 100: "#F3ECE8", 200: "#E6DDD7", 300: "#D4C6BD", 400: "#A8968B",
          500: "#7D6D63", 600: "#5E5048", 700: "#473C36", 800: "#302824", 900: "#1C1714", 950: "#100D0B",
        },
        brand: {
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#F97316",
          600: "#EA580C",
          700: "#C2410C",
          800: "#9A3412",
          900: "#7C2D12",
          950: "#431407",
        },
        sun: { DEFAULT: "#F5A524", soft: "#FDEBC8", deep: "#B7740A" },
        river: { DEFAULT: "#127C94", soft: "#D8EEF3" },
        clay: { DEFAULT: "#B5522A", soft: "#F7E3D8" },
        mist: "#FFF7ED",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "transition-strip":
          "linear-gradient(90deg, #9A3412 0%, #EA580C 32%, #F5A524 68%, #FDBA74 100%)",
      },
      borderColor: { DEFAULT: "hsl(var(--border))" },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "0" }, to: { height: "0" } },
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