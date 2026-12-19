/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        divine: {
          bg: '#1A0B26',
          surface: '#311646',
          surfaceLight: '#3D1D56',
          surfaceDark: '#230F33',
          gold: '#E9A832',
          goldLight: '#FEDB7A',
          orange: '#F6A23B',
          text: '#FFFFFF',
          muted: '#C8B6D8',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Cinzel"', 'Georgia', 'serif'],
      },
      boxShadow: {
        gold: '0 0 28px rgba(233, 168, 50, 0.16)',
        goldStrong: '0 8px 30px rgba(233, 168, 50, 0.28)',
        card: '0 14px 36px rgba(9, 2, 16, 0.45)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 18px rgba(233, 168, 50, 0.18)' },
          '50%': { boxShadow: '0 0 30px rgba(254, 219, 122, 0.34)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.3s ease-out',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
