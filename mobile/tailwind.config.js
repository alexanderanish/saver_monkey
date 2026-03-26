/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#10B981",
        "primary-dark": "#059669",
        accent: "#F59E0B",
        danger: "#EF4444",
        surface: "#F8FAFC",
        "surface-dark": "#1E293B",
      },
    },
  },
  plugins: [],
};
