/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#EFE3D0',
        paper: '#FBF6EE',
        sand: '#E4D2BA',
        terracotta: '#C87D4B',
        turmeric: '#E2A642',
        coriander: '#3C6E47',
        sage: '#7F9E82',
        mustard: '#B29B56',
        masala: '#B64126',
        ink: '#2A1D13',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'sans-serif'],
        poster: ['"Fraunces"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
        hand: ['"Fraunces"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(42, 29, 19, 0.08), 0 1px 2px rgba(42, 29, 19, 0.05)',
        'card-hover': '0 10px 26px rgba(42, 29, 19, 0.14), 0 2px 6px rgba(42, 29, 19, 0.08)',
        popover: '0 18px 42px rgba(42, 29, 19, 0.22), 0 4px 12px rgba(42, 29, 19, 0.10)',
      },
    },
  },
  plugins: [],
}
