/** @type {import('tailwindcss').Config} */
// Design tokens. Colours read CSS variables (src/styles/tailwind.css) so the dark/light
// theme swap happens by toggling a class on <html>, with no component changes.
// Type, radius and shadow scales replace Tailwind's defaults so pages can only use these steps.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Type scale: body 17px, ratio 1.333. Display is used on the first screen only.
    fontSize: {
      sm: ['14px', { lineHeight: '1.55' }],
      base: ['17px', { lineHeight: '1.6' }],
      h3: ['22.66px', { lineHeight: '1.25' }],
      h2: ['30.2px', { lineHeight: '1.2' }],
      h1: ['40.3px', { lineHeight: '1.1' }],
      display: ['53.7px', { lineHeight: '1.05' }],
    },
    // Radius scale from the surface pick: 12px on controls, 16px on panels.
    borderRadius: {
      none: '0',
      control: '12px',
      panel: '16px',
    },
    // One soft neutral shadow, used only under the main picture (the Flow canvas).
    boxShadow: {
      none: 'none',
      lift: '0 16px 40px -16px rgb(0 0 0 / 0.12)',
    },
    extend: {
      colors: {
        bg: v('bg'),
        surface: v('surface'),
        text: v('text'),
        muted: v('muted'),
        field: v('field'),
        error: v('error'),
        sf: v('accent-sf'),
        mern: v('accent-mern'),
        'on-accent': v('on-accent'),
        rule: v('rule'),
      },
      fontFamily: {
        display: ['Bungee', 'Impact', '"Arial Black"', 'sans-serif'],
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { content: '1200px', measure: '68ch' },
      keyframes: {
        // First-screen entrance: each item slides up 12px, once.
        rise: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } },
        // Hero Flow canvas: a data packet travels one connector, (--dx, --dy) in SVG user units.
        packet: {
          '0%': { transform: 'translate(0, 0)', opacity: '0' },
          '15%, 85%': { opacity: '1' },
          '100%': { transform: 'translate(var(--dx), var(--dy))', opacity: '0' },
        },
        // Hero Flow canvas: a node briefly highlights when a packet arrives.
        hit: {
          '0%, 100%': { strokeOpacity: 'var(--rest, 0.35)' },
          '40%': { strokeOpacity: '1' },
        },
      },
      animation: {
        rise: 'rise 300ms cubic-bezier(0.2, 0, 0, 1) both',
        packet: 'packet 0.6s cubic-bezier(0.4, 0, 0.2, 1) both',
        hit: 'hit 0.7s ease-out both',
      },
    },
  },
  plugins: [],
};
