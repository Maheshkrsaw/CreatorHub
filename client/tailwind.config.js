/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: { fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Space Grotesk', 'sans-serif'] }, colors: { ink: '#09090b', panel: '#111114', line: '#27272a', muted: '#a1a1aa', accent: '#b7f36b' }, boxShadow: { glow: '0 0 80px rgba(183,243,107,.12)' } } },
  plugins: [],
};
