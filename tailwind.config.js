/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2D3436',
        background: '#F9F9F9',
        accent: '#0984E3',
      },
    },
  },
  plugins: [],
}