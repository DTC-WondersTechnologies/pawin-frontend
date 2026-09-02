/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        slate: {
          900: '#0f172a',
          800: '#1e293b',
        },
        background: '#0f172a',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: '#111827',
          foreground: '#f1f5f9',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: '#94a3b8',
        },
        border: '#1e293b',
        input: '#1e293b',
      }
    },
  },
  plugins: [],
}