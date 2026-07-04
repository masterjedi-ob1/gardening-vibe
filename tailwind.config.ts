import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Zen Eastern Nature — forest ramp (primary). garden-600/700 anchor CTAs.
        garden: {
          50: '#F2F7F4',
          100: '#E1EDE6',
          200: '#C1E0CE',
          300: '#A5D0B9',
          400: '#6FA88C',
          500: '#40745D',
          600: '#2D5F4A',
          700: '#1B4332',
          800: '#123227',
          900: '#0A241B',
        },
        // Warm earth — kept for soil/supply accents
        soil: {
          50: '#FAF8F2',
          100: '#F2EDE1',
          200: '#E5DAC2',
          300: '#D2BE98',
          400: '#BC9C6C',
          500: '#A98350',
          600: '#906A41',
          700: '#775438',
          800: '#624533',
          900: '#523A2D',
        },
        // Matcha / sage ramp — mindfulness surfaces
        zen: {
          50: '#F4F7EF',
          100: '#E7EFDC',
          200: '#D3E3C0',
          300: '#B7CE9C',
          400: '#9CBD7B',
          500: '#7BA65A',
          600: '#4F772D',
          700: '#40611F',
          800: '#354F1E',
          900: '#2C421D',
        },
        parchment: '#FDFCF8',
        ink: '#151C27',
        mist: '#E5E7EB',
        wasabi: '#90BE6D',
        bamboo: '#A3B18A',
        peach: '#FFD7BA',
        forest: {
          DEFAULT: '#1B4332',
          deep: '#012D1D',
        },
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-caslon)', 'Georgia', 'serif'],
      },
      boxShadow: {
        ambient: '0 8px 30px -4px rgba(27, 67, 50, 0.10)',
        'ambient-lg': '0 16px 48px -8px rgba(27, 67, 50, 0.14)',
        glow: '0 0 48px rgba(144, 190, 109, 0.45)',
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        sprout: {
          '0%': { transform: 'scaleY(0.9)', opacity: '0.7' },
          '100%': { transform: 'scaleY(1)', opacity: '1' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.9' },
          '50%': { transform: 'scale(1.04)', opacity: '1' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.5' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out',
        sprout: 'sprout 0.4s ease-out',
        breathe: 'breathe 4s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 1.6s ease-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
