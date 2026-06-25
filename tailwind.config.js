/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pertamina: {
          red: '#E31E24',
          blue: '#0054A6',
          green: '#009B4E',
        }
      }
    },
  },
  plugins: [],
}