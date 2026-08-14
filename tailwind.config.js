/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ice: '#dff3ff',
        frost: '#7ec8e3',
        deepsea: '#1b6ca8',
      },
    },
  },
  plugins: [],
}
