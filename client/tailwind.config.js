/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50: '#f0f4ff', 100: '#e0e9ff', 200: '#c7d7fe', 300: '#a4bcfd', 400: '#819cf8', 500: '#5f7bf3', 600: '#4a5fe8', 700: '#3a4dd4', 800: '#3141ac', 900: '#2d3988', 950: '#1e2456' },
        cold: { 50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc', 400: '#38bdf8', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1', 800: '#075985', 900: '#0c4a6e' },
        ice: { 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1', 400: '#94a3b8', 500: '#64748b' }
      }
    }
  },
  plugins: [require('@tailwindcss/forms')]
};
