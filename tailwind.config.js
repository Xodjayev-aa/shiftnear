/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Semantic surface tokens. Values live in index.css as :root / .dark
        // custom properties, so switching theme is a single class toggle and
        // components never hardcode light- or dark-only colours.
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        panel: 'rgb(var(--c-panel) / <alpha-value>)',
        raised: 'rgb(var(--c-raised) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        ink2: 'rgb(var(--c-ink-2) / <alpha-value>)',
        ink3: 'rgb(var(--c-ink-3) / <alpha-value>)',
        ink4: 'rgb(var(--c-ink-4) / <alpha-value>)',
        // Inverted pair for solid action buttons: dark in light mode,
        // light in dark mode.
        solid: 'rgb(var(--c-solid) / <alpha-value>)',
        onsolid: 'rgb(var(--c-on-solid) / <alpha-value>)',
        // Status tints (verified / approximate / informational).
        oksoft: 'rgb(var(--c-ok-soft) / <alpha-value>)',
        okink: 'rgb(var(--c-ok-ink) / <alpha-value>)',
        warnsoft: 'rgb(var(--c-warn-soft) / <alpha-value>)',
        warnink: 'rgb(var(--c-warn-ink) / <alpha-value>)',
        infosoft: 'rgb(var(--c-info-soft) / <alpha-value>)',
        infoink: 'rgb(var(--c-info-ink) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,0.04), 0 6px 20px -8px rgba(15,23,42,0.10)',
        lift: '0 2px 6px rgba(15,23,42,0.06), 0 16px 34px -12px rgba(15,23,42,0.18)',
        sheet: '0 -10px 40px -12px rgba(15,23,42,0.28)',
      },
      keyframes: {
        'slide-up': {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.97) translateY(8px)', opacity: '0' },
          '100%': { transform: 'scale(1) translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-420px 0' },
          '100%': { backgroundPosition: '420px 0' },
        },
      },
      animation: {
        'slide-up': 'slide-up 0.26s cubic-bezier(0.22,1,0.36,1)',
        'scale-in': 'scale-in 0.2s cubic-bezier(0.22,1,0.36,1)',
        'fade-in': 'fade-in 0.2s ease-out',
        shimmer: 'shimmer 1.5s linear infinite',
      },
    },
  },
  plugins: [],
};
