/** @type {import('tailwindcss').Config} */
// Colors read CSS variables (defined in src/styles/tailwind.css) so the dark/light
// theme swap happens by toggling a class on <html>, with no component changes.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        surface: v('surface'),
        line: v('line'),
        text: v('text'),
        muted: v('muted'),
        sf: v('accent-sf'),
        mern: v('accent-mern'),
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: { content: '1200px' },
      backgroundImage: {
        accent: 'linear-gradient(135deg, rgb(var(--accent-sf)), rgb(var(--accent-mern)))',
      },
      keyframes: {
        blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
        mesh: {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '50%': { transform: 'translate(4%, -3%) scale(1.08)' },
        },
        dash: { to: { strokeDashoffset: '-24' } },
        breathe: { '0%,100%': { transform: 'scale(1)', opacity: '0.7' }, '50%': { transform: 'scale(1.35)', opacity: '1' } },
        'fade-up': { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'none' } },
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
        blink: 'blink 1s step-end infinite',
        mesh: 'mesh 18s ease-in-out infinite',
        dash: 'dash 1.2s linear infinite',
        // Plain CSS so content is always visible at the end, even if JS animation stalls.
        'fade-up': 'fade-up 0.5s ease-out both',
        breathe: 'breathe 3.5s ease-in-out infinite',
        packet: 'packet 0.6s cubic-bezier(0.4, 0, 0.2, 1) both',
        hit: 'hit 0.7s ease-out both',
      },
    },
  },
  plugins: [],
};
