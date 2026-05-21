/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,tsx,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0f172a',
        panel: '#1e293b',
        surface: '#334155',
        border: '#475569',
        text: {
          DEFAULT: '#f8fafc',
          muted: '#94a3b8',
        },
        primary: {
          DEFAULT: '#8b5cf6',
          hover: '#7c3aed',
        }
      }
    },
  },
  plugins: [],
}
