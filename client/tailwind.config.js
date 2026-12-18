/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0F19',
        'surface-card': '#111827',
        'surface-elevated': '#171F30',
        'border-subtle': '#1F2937',
        'electric-indigo': '#6366F1',
        'gold-amber': '#F59E0B',
        'verified-emerald': '#10B981',
      },
    },
  },
  plugins: [],
};
