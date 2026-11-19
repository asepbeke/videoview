/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#07090e',
        surface: {
          DEFAULT: '#0f1420',
          elevated: '#161c2c',
          border: 'rgba(255, 255, 255, 0.08)'
        },
        brand: {
          purple: '#8b5cf6',
          indigo: '#6366f1',
          blue: '#3b82f6',
          cyan: '#06b6d4'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        'glow': '0 0 30px -5px rgba(99, 102, 241, 0.35)',
        'glow-purple': '0 0 30px -5px rgba(139, 92, 246, 0.35)'
      }
    }
  },
  plugins: []
};
