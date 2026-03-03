/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
 theme: {
  extend: {
    backgroundImage: {
      'cozy-gradient': 'linear-gradient(180deg, #DAD7CD 0%, #DAD7CD 50%, rgba(218, 215, 205, 0.5) 100%)',
    },
  },
},
  plugins: [],
}
