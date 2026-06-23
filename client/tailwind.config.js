/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Satoshi", "Aptos", "Segoe UI", "sans-serif"],
        display: ["Space Grotesk", "Satoshi", "sans-serif"]
      },
      colors: {
        ink: "#18201c",
        moss: "#304f3d",
        citrus: "#d7f171",
        tide: "#2f7f95",
        coral: "#ef6f5e",
        linen: "#f6f1e8"
      },
      boxShadow: {
        panel: "0 18px 45px rgba(24, 32, 28, 0.08)"
      }
    }
  },
  plugins: []
};
