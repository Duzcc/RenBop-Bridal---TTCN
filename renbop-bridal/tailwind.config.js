/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Noir Romantique Core Palette ──
        noir:    "#0A1612",          // Deepest dark bg
        forest:  "#0D1F1A",          // Primary dark surface
        "forest-mid":  "#142820",    // Cards on dark
        "forest-soft": "#1C3329",    // Borders on dark
        gold:    "#BFA06C",          // Primary accent
        "gold-light": "#D4BA8A",     // Gold hover
        "gold-pale":  "#EBD9B4",     // Muted gold tint
        mist:    "#F7F3EE",          // Off-white main bg
        linen:   "#EDE8E0",          // Subtle secondary bg
        "warm-gray": "#B8AFA4",      // Muted text on light
        bark:    "#7A6E63",          // Very muted text
        silk:    "#FDFAF7",          // Near-white surfaces

        // ── Legacy aliases (keep so old components don't break) ──
        ivory:        "#F7F3EE",
        charcoal:     "#0D1F1A",
        champagne:    "#86672F",      // đậm hơn #BFA06C để chữ/nền đạt tương phản WCAG AA trên nền sáng
        "charcoal-light":   "#1C3329",
        "ivory-dark":       "#EDE8E0",
        "champagne-light":  "#D4BA8A",
        "champagne-dark":   "#A6895A",
        cream:  "#FDFAF7",
        blush:  "#F7F3EE",
        rose:   "#EDE8E0",
        petal:  "#FDFAF7",

        // Functional
        white: "#FFFFFF",
        black: "#000000",

        gray: {
          50: "#FAFAFA",
          100: "#F5F5F5",
          200: "#E5E5E5",
          300: "#D4D4D4",
          400: "#A3A3A3",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
        },
      },
      fontFamily: {
        // Serif — editorial headings
        serif: ['"EB Garamond"', 'Georgia', '"Times New Roman"', 'serif'],
        // Display — decorative titles
        display: ['"Cinzel"', 'serif'],
        // Sans — body / UI
        sans: ['"DM Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      fontSize: {
        'xs':   ['0.75rem',  { lineHeight: '1.5' }],
        'sm':   ['0.875rem', { lineHeight: '1.6' }],
        'base': ['1rem',     { lineHeight: '1.75' }],
        'lg':   ['1.125rem', { lineHeight: '1.75' }],
        'xl':   ['1.25rem',  { lineHeight: '1.75' }],
        '2xl':  ['1.5rem',   { lineHeight: '1.5' }],
        '3xl':  ['1.875rem', { lineHeight: '1.4' }],
        '4xl':  ['2.25rem',  { lineHeight: '1.3' }],
        '5xl':  ['3rem',     { lineHeight: '1.2' }],
        '6xl':  ['3.75rem',  { lineHeight: '1.1' }],
        '7xl':  ['4.5rem',   { lineHeight: '1' }],
        '8xl':  ['5.5rem',   { lineHeight: '1' }],
      },
      letterSpacing: {
        tighter: '-0.05em',
        tight:   '-0.025em',
        normal:  '0',
        wide:    '0.025em',
        wider:   '0.05em',
        widest:  '0.2em',
        ultra:   '0.3em',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '26': '6.5rem',
        '30': '7.5rem',
        '34': '8.5rem',
        '38': '9.5rem',
      },
      maxWidth: {
        'container': '1320px',
        'wide': '1520px',
        'narrow': '960px',
        'text': '720px',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'ken-burns': 'kenBurns 20s ease-in-out infinite',
        'scroll-line': 'scrollLine 2s ease-in-out infinite',
        'gold-pulse': 'goldPulseRing 2s ease-out infinite',
      },
    },
  },
  plugins: [],
}
