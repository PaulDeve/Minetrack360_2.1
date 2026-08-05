/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef4ff',
          100: '#d9e5ff',
          200: '#b3cbff',
          300: '#80a8ff',
          400: '#4d7dff',
          500: '#2456f0',
          600: '#1a3fc4',
          700: '#15319c',
          800: '#0f2470',
          900: '#0a1a4d',
          950: '#060f2e',
        },
        success: { light: '#dcfce7', DEFAULT: '#16a34a', dark: '#166534' },
        warning: { light: '#fef9c3', DEFAULT: '#ca8a04', dark: '#854d0e' },
        danger: { light: '#fee2e2', DEFAULT: '#dc2626', dark: '#991b1b' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn .3s ease-out',
        'slide-up': 'slideUp .3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
