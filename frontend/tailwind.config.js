/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        // Monevo brand (violet)
        brand: {
          50: '#f6f2ff',
          100: '#ede6ff',
          200: '#dccfff',
          300: '#c3adff',
          400: '#a47dfa',
          500: '#8b57f2',
          600: '#7438e0',
          700: '#5f27c2',
          800: '#4c1f9c',
          900: '#3a1778',
          950: '#1f0b47',
        },
        // Purple-tinted neutrals: every slate-* class in the app becomes theme-aware
        slate: {
          50: '#faf8ff',
          100: '#f3effd',
          200: '#e6dffa',
          300: '#cfc4f0',
          400: '#9a8cc8',
          500: '#7a6bb0',
          600: '#5d4d94',
          700: '#43336f',
          800: '#2a1d52',
          900: '#1b1038',
          950: '#0f0824',
        },
      },
      boxShadow: {
        card: '0 4px 24px -6px rgba(95, 39, 194, 0.10), 0 1px 3px rgba(95, 39, 194, 0.05)',
        glow: '0 10px 28px -8px rgba(95, 39, 194, 0.55)',
      },
      animation: {
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        slideUp: {
          from: { transform: 'translateY(20px)', opacity: 0 },
          to: { transform: 'translateY(0)', opacity: 1 },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}
