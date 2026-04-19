/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        medical: {
          50: '#f0f9f4',
          100: '#dcf0e6',
          200: '#bbe2cf',
          300: '#8ecdb0',
          400: '#5cb38d',
          500: '#3a9870',
          600: '#2a7a59',
          700: '#226248',
          800: '#1d4f3b',
          900: '#194131',
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Sora', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    }
  },
  plugins: []
};
