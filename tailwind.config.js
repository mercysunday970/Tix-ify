/** @type {import('tailwindcss').Config} */
export default {
  // CRITICAL: This is the content array that scans your .vue files
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}