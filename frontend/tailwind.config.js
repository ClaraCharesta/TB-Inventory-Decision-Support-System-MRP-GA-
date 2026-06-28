/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        secondary: "#1E293B",
        success: "#10B981",
        warning: "#F59E0B",
        danger: "#EF4444",
        background: "#F8FAFC",
        card: "#FFFFFF",
        borderColor: "#E2E8F0",
        textMain: "#0F172A",
        textMuted: "#64748B",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0, 0, 0, 0.01)",
        medium: "0 15px 35px rgba(0, 0, 0, 0.03)",
        glow: "0 4px 14px rgba(37, 99, 235, 0.2)",
      }
    },
  },
  plugins: [],
}
