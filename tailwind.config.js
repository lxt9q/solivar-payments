/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Cairo"', 'system-ui', '-apple-system', 'sans-serif'],
        brand: ['"Rajdhani"', '"Cairo"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        solivar: {
          bg: '#0A1414',
          surface: '#0F1C1C',
          surfaceAlt: '#122020',
          border: '#1F3636',
          accent: '#2D6E6E',
          accentHover: '#3B8F8F',
          accentDeep: '#164242',
          text: '#F3F8F8',
          muted: '#8FA8A8',
          lightBg: '#F6FAFA',
          lightBorder: '#D8E6E6',
        },
      },
      keyframes: {
        'fade-slide-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'number-pop': {
          '0%': { opacity: '0', transform: 'translateY(4px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-slide-up': 'fade-slide-up 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'number-pop': 'number-pop 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
