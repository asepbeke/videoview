/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#080b16',
        canvas: '#101629',
        sidebar: 'rgba(16, 22, 41, 0.62)',
        surface: {
          DEFAULT: 'rgba(255, 255, 255, 0.06)',
          card: 'rgba(255, 255, 255, 0.06)',
          elevated: 'rgba(255, 255, 255, 0.11)',
          border: 'rgba(255, 255, 255, 0.12)'
        },
        nexify: {
          accent: '#8b5cf6',
          bright: '#38bdf8',
          cyan: '#22d3ee',
          violet: '#8b5cf6',
          hover: '#7c3aed',
          dark: '#101629',
          dim: 'rgba(139, 92, 246, 0.18)'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        'glass-sm': '18px',
        'glass-md': '24px',
        'glass-lg': '32px',
        'glass-xl': '40px'
      },
      boxShadow: {
        'accent-glow': '0 0 28px -4px rgba(139, 92, 246, 0.5)',
        'neon-glow': '0 0 24px -4px rgba(56, 189, 248, 0.45)',
        'card-soft': '0 12px 36px -8px rgba(0, 0, 0, 0.45)'
      }
    }
  },
  plugins: []
};
