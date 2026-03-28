/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand
        primary: '#37B67F',
        'primary-hover': '#2EA370',
        'primary-light': '#9FE870',
        'primary-dark': '#163300',
        'primary-subtle': '#F0FAF5',
        // Neutral scale
        'gray-900': '#111111',
        'gray-700': '#666666',
        'gray-400': '#999999',
        'gray-100': '#EBEBEB',
        'gray-50': '#FAFAFA',
        // Surfaces
        surface: '#FFFFFF',
        'surface-elevated': '#FFFFFF',
        'surface-sunken': '#F8F8F8',
        // Borders
        'border-subtle': '#EBEBEB',
        'border-strong': '#D4D4D4',
        // Semantic
        danger: '#E53E3E',
        'danger-subtle': '#FFF5F5',
        warning: '#D97706',
        'warning-subtle': '#FFFBEB',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        content: '1280px',
      },
      borderRadius: {
        '4xl': '20px',
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 8px rgba(0,0,0,0.06), 0 12px 24px rgba(0,0,0,0.10)',
        'elevated': '0 8px 16px rgba(0,0,0,0.08), 0 24px 48px rgba(0,0,0,0.12)',
      },
    },
  },
  plugins: [],
}
