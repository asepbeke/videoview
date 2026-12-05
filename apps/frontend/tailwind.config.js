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
          border: 'rgba(255, 255, 255, 0.08)'
        },
        nexify: {
          accent: '#6366f1',
          bright: '#818cf8',
          violet: '#8b5cf6',
          hover: '#4f46e5',
          dark: '#161b33',
          dim: 'rgba(99, 102, 241, 0.16)'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        'accent-glow': '0 0 24px -4px rgba(99, 102, 241, 0.45)',
        'card-soft': '0 10px 30px -10px rgba(0, 0, 0, 0.5)'
      }
    }
  },
  plugins: []
};
