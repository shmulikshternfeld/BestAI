/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        'primary-brand': 'var(--color-primary-brand)',
        'accent-neon': 'var(--color-accent-neon)',
        'surface-dark': 'var(--color-surface-dark)',
        'surface-light': 'var(--color-surface-light)',
        'surface-hover': 'var(--color-surface-hover)',
        'app-bg': 'var(--bg-app)',
        'app-text': 'var(--text-app)',
        'text-muted': 'var(--text-muted)',
      },
      fontFamily: {
        sans: ['Heebo', 'Rubik', 'sans-serif'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
