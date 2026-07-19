/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: "#081120", // Obsidian Dark Blue
          light: "#F4F6F9",   // Soft light mode gray
        },
        panel: {
          dark: "rgba(11, 18, 33, 0.7)",  // Semi-transparent dark slate
          light: "rgba(255, 255, 255, 0.8)",
        },
        accent: {
          cyan: "#00F0FF",   // Electric Cyan
          blue: "#0066FF",   // Electric Blue
          purple: "#9933FF", // Electric Purple
        },
        threat: {
          critical: "#FF3366", // Critical alert red
          high: "#FFCC00",     // High warning yellow
          medium: "#33CC33",   // Stable green
        }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        heading: ["Outfit", "sans-serif"],
      },
      boxShadow: {
        "glow-cyan": "0 0 15px rgba(0, 240, 255, 0.3)",
        "glow-blue": "0 0 15px rgba(0, 102, 255, 0.3)",
        "glow-purple": "0 0 15px rgba(153, 51, 255, 0.3)",
      },
      animation: {
        "cyber-pulse": "cyberPulse 3s infinite ease-in-out",
        "grid-move": "gridMove 20s linear infinite",
      },
      keyframes: {
        cyberPulse: {
          "0%, 100%": { opacity: 0.2 },
          "50%": { opacity: 0.6 },
        },
        gridMove: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(40px)" },
        }
      }
    },
  },
  plugins: [],
}
