import type { Config } from 'tailwindcss';

/**
 * Breakpoints mirror Webflow's defaults, which the reference site uses:
 *   phone     : <= 479px
 *   landscape : 480 - 767px   (`ph`)
 *   tablet    : 768 - 991px   (`tb`)
 *   desktop   : >= 992px      (`dk`)
 */
const config: Config = {
  corePlugins: { container: false },
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      ph: '480px',
      tb: '768px',
      dk: '992px',
    },
    extend: {
      colors: {
        jet: '#0a0a0a',
        ink: '#262626',
        'grey-dark': '#3d3d3d',
        'grey-border': '#282828',
        'grey-light': '#c9c9c9',
        green: '#94b858',
      },
      fontFamily: {
        sans: ['var(--font-geist)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
        display: ['var(--font-display)', 'var(--font-geist)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '7px',
        card: '7px',
        label: '5px',
        pill: '40px',
      },
      transitionTimingFunction: {
        strata: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
