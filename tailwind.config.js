/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FFF8F3',
        'soft-pink': '#F8DDE5',
        pink: '#F3BFCF',
        cta: '#D6688E',
        'cta-hover': '#C2557B',
        butter: '#FFF0B8',
        lavender: '#E5DDF8',
        mint: '#DDEFE2',
        'pale-blue': '#DCE8F8',
        ink: '#394C8A',
      },
      fontFamily: {
        hand: ['"Patrick Hand"', 'cursive'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
