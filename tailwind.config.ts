import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        gold: {
          DEFAULT: "#d4af37",
          light: "#ffdf7a",
          dark: "#a37e1a",
          glow: "rgba(212, 175, 55, 0.15)",
        },
        cyber: {
          blue: "#0052ff",
          cyan: "#00f2fe",
          purple: "#7928ca",
          pink: "#ff0080",
          glow: "rgba(0, 82, 255, 0.15)",
        },
        dark: {
          bg: "#020204",
          card: "#0d0e12",
          border: "rgba(255, 255, 255, 0.08)",
        }
      },
      boxShadow: {
        "neon-blue": "0 0 15px rgba(0, 82, 255, 0.3), 0 0 30px rgba(0, 82, 255, 0.1)",
        "neon-gold": "0 0 15px rgba(212, 175, 55, 0.3), 0 0 30px rgba(212, 175, 55, 0.1)",
        "premium-glass": "inset 0 1px 1px rgba(255, 255, 255, 0.1), 0 10px 30px rgba(0, 0, 0, 0.5)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #ffdf7a 0%, #d4af37 50%, #a37e1a 100%)",
        "cyber-gradient": "linear-gradient(135deg, #00f2fe 0%, #0052ff 100%)",
        "dark-radial": "radial-gradient(circle at center, #121318 0%, #020204 100%)",
      },
      animation: {
        "pulse-glow": "pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "shimmer-slide": "shimmerSlide 3s linear infinite",
        "screen-shake": "screenShake 0.4s cubic-bezier(.36,.07,.19,.97) both",
        "stadium-sweep": "stadiumSweep 8s ease-in-out infinite",
        "float-slow": "floatSlow 6s ease-in-out infinite",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: ".85", transform: "scale(1.02)" },
        },
        shimmerSlide: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        screenShake: {
          "10%, 90%": { transform: "translate3d(-1px, 0, 0)" },
          "20%, 80%": { transform: "translate3d(2px, 0, 0)" },
          "30%, 50%, 70%": { transform: "translate3d(-4px, 0, 0)" },
          "40%, 60%": { transform: "translate3d(4px, 0, 0)" },
        },
        stadiumSweep: {
          "0%, 100%": { transform: "rotate(-35deg) scaleY(1)" },
          "50%": { transform: "rotate(35deg) scaleY(1.2)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(1deg)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;

