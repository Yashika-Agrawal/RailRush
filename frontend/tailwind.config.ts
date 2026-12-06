import type { Config } from 'tailwindcss';

const c = (v: string) => ({ opacityValue }: { opacityValue?: string }) =>
  opacityValue === undefined
    ? `var(${v})`
    : `color-mix(in srgb, var(${v}) calc(${opacityValue} * 100%), transparent)`;

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    screens: {
      xs: '480px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        bg: c('--color-bg'),
        raised: c('--color-raised'),
        surface: {
          1: c('--color-surface-1'),
          2: c('--color-surface-2'),
          3: c('--color-surface-3'),
        },
        text: {
          DEFAULT: c('--color-text'),
          2: c('--color-text-2'),
          3: c('--color-text-3'),
          disabled: c('--color-text-disabled'),
        },
        border: {
          DEFAULT: c('--color-border'),
          subtle: c('--color-border'),
          strong: c('--color-border-strong'),
        },
        action: {
          DEFAULT: c('--color-action'),
          hover: c('--color-action-hover'),
        },
        'on-action': c('--color-on-action'),
        accent: c('--color-accent'),
        ticket: {
          DEFAULT: c('--color-ticket'),
          ink: c('--color-ticket-ink'),
        },
        secondary: c('--color-secondary'),
        success: c('--color-success'),
        warning: c('--color-warning'),
        error: c('--color-error'),
        info: c('--color-info'),
        focus: c('--color-focus'),
      },
      borderColor: {
        DEFAULT: 'var(--color-border)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        body: 'var(--font-body)',
        data: 'var(--font-data)',
      },
      borderRadius: {
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        float: 'var(--shadow-float)',
      },
      spacing: {
        'space-0': '0',
        'space-1': 'var(--space-1)',
        'space-2': 'var(--space-2)',
        'space-3': 'var(--space-3)',
        'space-4': 'var(--space-4)',
        'space-6': 'var(--space-6)',
        'space-8': 'var(--space-8)',
        'space-12': 'var(--space-12)',
        'space-16': 'var(--space-16)',
        'space-24': 'var(--space-24)',
        'space-32': 'var(--space-32)',
      },
      transitionDuration: {
        instant: 'var(--dur-instant)',
        fast: 'var(--dur-fast)',
        base: 'var(--dur-base)',
        slow: 'var(--dur-slow)',
        route: 'var(--dur-route)',
      },
      transitionTimingFunction: {
        depart: 'var(--ease-depart)',
        arrive: 'var(--ease-arrive)',
        glide: 'var(--ease-glide)',
      },
      zIndex: {
        background: 'var(--z-background)',
        base: 'var(--z-base)',
        sticky: 'var(--z-sticky)',
        dropdown: 'var(--z-dropdown)',
        overlay: 'var(--z-overlay)',
        dialog: 'var(--z-dialog)',
        toast: 'var(--z-toast)',
        tooltip: 'var(--z-tooltip)',
      },
    },
  },
  plugins: [],
};

export default config;
