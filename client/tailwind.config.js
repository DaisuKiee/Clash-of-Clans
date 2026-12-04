/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Clash of Clans themed colors
        coc: {
          'dark-green': '#1a2c1a',
          'forest': '#2d4a2d',
          'wood': '#4a3418',
          'wood-light': '#6b5235',
          'wood-dark': '#3a2810',
          'gold': '#ffd700',
          'gold-light': '#ffed4e',
          'gold-dark': '#d4af37',
          'stone': '#5a5a5a',
          'stone-light': '#7a7a7a',
          'cream': '#f5f1e8',
          'brown-dark': '#2b1810',
          'green-success': '#4caf50',
          'red-danger': '#8b0000',
        },
      },
      backgroundImage: {
        'wood-texture': "url('/assets/backgrounds/wood-texture.jpg')",
        'stone-texture': "url('/assets/backgrounds/stone-texture.jpg')",
        'village-bg': "url('/assets/backgrounds/village.jpg')",
      },
      fontFamily: {
        'display': ['Georgia', 'serif'],
        'body': ['system-ui', 'sans-serif'],
      },
      boxShadow: {
        'coc': '0 4px 6px rgba(0, 0, 0, 0.5)',
        'coc-lg': '0 10px 20px rgba(0, 0, 0, 0.6)',
        'inset-coc': 'inset 0 2px 4px rgba(0, 0, 0, 0.4)',
      },
    },
  },
  plugins: [],
}
