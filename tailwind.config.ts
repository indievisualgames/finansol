import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./game/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        orbitron: ["var(--font-orbitron)", "sans-serif"],
        inter: ["var(--font-inter)", "sans-serif"],
      },
      colors: {
        "neon-purple": "#b44fff",
        "neon-purple-dark": "#7c22c5",
        "cyber-cyan": "#00f5ff",
        "cyber-cyan-dark": "#00aab5",
        "plasma-pink": "#ff2d78",
        "gold-xp": "#ffd700",
        "gold-xp-dark": "#c9a800",
        "navy-deep": "#0a0e1a",
        "navy-mid": "#111827",
        "navy-light": "#1a2235",
        "card-glass": "rgba(26, 34, 53, 0.7)",
      },
      backgroundImage: {
        "cyber-gradient": "linear-gradient(135deg, #0a0e1a 0%, #0d1527 50%, #0a0e1a 100%)",
        "neon-gradient": "linear-gradient(135deg, #b44fff 0%, #00f5ff 100%)",
        "gold-gradient": "linear-gradient(135deg, #ffd700 0%, #ff9900 100%)",
      },
      animation: {
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "scan-line": "scanLine 4s linear infinite",
        "border-spin": "borderSpin 3s linear infinite",
        "fade-in-up": "fadeInUp 0.6s ease-out forwards",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 10px #b44fff, 0 0 20px #b44fff40" },
          "50%": { boxShadow: "0 0 25px #b44fff, 0 0 50px #b44fff60, 0 0 80px #b44fff30" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        scanLine: {
          "0%": { top: "-2px" },
          "100%": { top: "100%" },
        },
        borderSpin: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      boxShadow: {
        "neon-purple": "0 0 20px #b44fff60, 0 0 40px #b44fff30",
        "neon-cyan": "0 0 20px #00f5ff60, 0 0 40px #00f5ff30",
        "neon-gold": "0 0 20px #ffd70060, 0 0 40px #ffd70030",
        glass: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
