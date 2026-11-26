/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#EEF2F7',
          100: '#D5E0EE',
          200: '#ABBEDB',
          300: '#7B98C4',
          400: '#4F71A8',
          500: '#2E4E86',
          600: '#1D3766',
          700: '#14284D',
          800: '#0E1D39',
          900: '#0A1628',
          950: '#060D1A',
        },
        electric: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 16px -2px rgba(10, 22, 40, 0.06), 0 1px 4px -1px rgba(10, 22, 40, 0.04)',
        card: '0 8px 30px -6px rgba(10, 22, 40, 0.08)',
        glow: '0 0 32px -4px rgba(37, 99, 235, 0.35)',
      },
    },
  },
  plugins: [],
};
