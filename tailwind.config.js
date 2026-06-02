/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,ts,js}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1f6feb",
      },
    },
  },
  plugins: [],
};
