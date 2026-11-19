/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#090e15',
        canvas: '#0c121b',
        sidebar: '#080d13',
        surface: {
          DEFAULT: '#111923',
          card: '#141d28',
          elevated: '#182433',
          border: 'rgba(255, 255, 255, 0.07)'
        },
        nexify: {
          teal: '#00e5b0',
          cyan: '#00d2aa',
          hover: '#05f5be',
          dark: '#072421',
          dim: 'rgba(0, 229, 176, 0.15)'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        'teal-glow': '0 0 25px -4px rgba(0, 229, 176, 0.4)',
        'card-soft': '0 10px 30px -10px rgba(0, 0, 0, 0.5)'
      }
    }
  },
  plugins: []
};
