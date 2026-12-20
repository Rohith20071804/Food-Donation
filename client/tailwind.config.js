/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f2f7f3',
          100: '#dfece2',
          200: '#c0dac7',
          300: '#94bfa0',
          400: '#689e78',
          500: '#4d7c5b',
          600: '#3d6649',
          700: '#31523b',
          800: '#27412f',
          900: '#1f3426',
        },
        warm: {
          50: '#fdf6ef',
          100: '#fae8d7',
          200: '#f4cead',
          300: '#ecac79',
          400: '#e28446',
          500: '#c86432',
          600: '#aa4d24',
          700: '#8a3c1d',
        },
        cream: {
          50: '#15120f',
          100: '#201a15',
          200: '#2b231c',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
