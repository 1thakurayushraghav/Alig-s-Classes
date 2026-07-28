/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Carried over 1:1 from the original CSS variables so the brand
        // stays identical through the migration.
        primary: {
          DEFAULT: "#1a6b3c",
          light: "#2a8b4c",
          dark: "#0f4a2a",
        },
        gold: "#FFD700",
        surface: "#f0f7f2",
      },
      borderRadius: {
        card: "32px",
      },
      boxShadow: {
        card: "0 20px 50px rgba(0, 0, 0, 0.12)",
      },
    },
  },
  plugins: [],
};
