/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Barlow', 'system-ui', 'sans-serif'],
        display: ['"Barlow Condensed"', 'Barlow', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        steel: {
          50: '#F4F5F7',
          100: '#E8EBEE',
          200: '#D1D6DC',
          300: '#B0B8C1',
          400: '#87919E',
          500: '#67707D',
          600: '#515963',
          700: '#434950',
          800: '#393E44',
          900: '#0F172A',
          950: '#0A0E14',
        },
        amber: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        status: {
          open: '#B91C1C',
          openBg: '#FEF2F2',
          openBorder: '#FECACA',
          assigned: '#D97706',
          assignedBg: '#FFFBEB',
          assignedBorder: '#FDE68A',
          progress: '#475569',
          progressBg: '#F1F5F9',
          progressBorder: '#CBD5E1',
          resolved: '#4D7C0F',
          resolvedBg: '#F7FEE7',
          resolvedBorder: '#D9F99D',
        },
      },
      borderRadius: {
        panel: '4px',
        control: '4px',
      },
      boxShadow: {
        panel: '0 1px 0 rgba(15, 23, 42, 0.04)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'panel-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'brand-rise': {
          '0%': { opacity: '0', transform: 'translateY(6px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out both',
        'panel-in': 'panel-in 180ms ease-out both',
        'brand-rise': 'brand-rise 280ms ease-out both',
      },
    },
  },
  plugins: [],
}
