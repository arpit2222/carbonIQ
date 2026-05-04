/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#071009',
          900: '#0f1a13',
          850: '#132019',
          800: '#1a2e1f',
        },
        moss: {
          400: '#9ae6b4',
          500: '#22c55e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(34,197,94,0.25), 0 10px 30px rgba(0,0,0,0.35)',
      },
    },
  },
  plugins: [],
};
