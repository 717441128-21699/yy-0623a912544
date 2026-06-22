/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        brand: {
          50: '#F0FAF8',
          100: '#D5F1EC',
          200: '#A8E3D9',
          300: '#6DCFC3',
          400: '#3BB8AA',
          500: '#2BA89E',
          600: '#1F8A82',
          700: '#176D67',
          800: '#10524E',
          900: '#0A3633',
        },
        coral: {
          50: '#FEF2F1',
          100: '#FDE0DE',
          200: '#FBC3BF',
          300: '#F79B95',
          400: '#F07068',
          500: '#E8655A',
          600: '#D44A3E',
          700: '#B0362C',
          800: '#8C2820',
          900: '#6A1D17',
        },
        warm: {
          50: '#FAFAF8',
          100: '#F5F5F0',
          200: '#EBEBE3',
          300: '#D9D9CC',
          400: '#C4C3B0',
          500: '#AEA992',
          600: '#968F74',
          700: '#7A745D',
          800: '#5F5A4A',
          900: '#454238',
        },
        amber: {
          400: '#F5A623',
          500: '#E09515',
        },
        gold: {
          400: '#D4AF37',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"Source Han Sans SC"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
        'soft': '0 2px 8px rgba(43,168,158,0.08)',
      },
    },
  },
  plugins: [],
};
