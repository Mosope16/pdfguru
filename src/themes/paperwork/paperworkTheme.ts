import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral';

/**
 * Paperwork theme for PDFGuru.
 * Material: warm manila paper, crisp white document sheets, near-black ink
 * hairlines, moulded 6px tangerine action keys, and tabular mono figures.
 */
export const paperworkTheme = defineTheme({
  name: 'paperwork',
  extends: neutralTheme,
  palette: themePalette({
    accent: '#ef6a2b',
    neutral: '#787166',
    success: '#1f7a44',
    warning: '#b4690e',
    danger: '#c4302b',
    info: '#2c5b8c',
    vibrancy: 45,
    recipe: 'astryx-oklch-v2',
  }),
  typography: {
    scale: {base: 16, ratio: 1.25},
    body: {
      family: 'Red Hat Text',
      fallbacks: 'ui-sans-serif, system-ui, sans-serif',
    },
    heading: {
      family: 'Red Hat Display',
      fallbacks: '"Red Hat Text", ui-sans-serif, system-ui, sans-serif',
      weight: 'semibold',
      weights: {1: 'semibold', 2: 'semibold', 3: 'medium', 4: 'medium'},
    },
    code: {
      family: 'Red Hat Mono',
      fallbacks: 'ui-monospace, "SF Mono", Menlo, monospace',
    },
  },
  radius: {base: 4, multiplier: 1},
  motion: {fast: 140, medium: 260, slow: 480, ratio: 0.75},
  tokens: {
    '--color-background-body': ['#f3efe6', '#171614'],
    '--color-background-surface': ['#f9f7f1', '#1f1d1a'],
    '--color-background-card': ['#fdfcf8', '#262420'],
    '--color-background-popover': ['#fdfcf8', '#2a2723'],
    '--color-background-muted': ['#eae4d7', '#2c2924'],
    '--color-background-inverted': ['#1c1a17', '#f3efe6'],
    '--color-text-primary': ['#1c1a17', '#f2eee6'],
    '--color-text-secondary': ['#5c564d', '#b3aba0'],
    '--color-text-disabled': ['#9c9487', '#6c665d'],
    '--color-icon-primary': ['#1c1a17', '#f2eee6'],
    '--color-icon-secondary': ['#5c564d', '#b3aba0'],
    '--color-border': ['#dcd5c7', '#38342e'],
    '--color-border-emphasized': ['#bdb4a4', '#4d4840'],
    '--color-border-control': ['#8f8677', '#6d665b'],
    '--color-accent': ['#ef6a2b', '#f2783e'],
    '--color-on-accent': ['#1c1a17', '#1a1714'],
    '--color-text-accent': ['#b84312', '#f79363'],
    '--color-icon-accent': ['#c84c17', '#f79363'],
    '--color-accent-muted': ['#ef6a2b24', '#f2783e2b'],
    '--color-success': ['#1f7a44', '#3fb36c'],
    '--color-success-muted': ['#1f7a441a', '#3fb36c24'],
    '--color-text-success': ['#186337', '#68cf8f'],
    '--color-error': ['#c4302b', '#e55852'],
    '--color-error-muted': ['#c4302b1a', '#e5585224'],
    '--color-text-error': ['#a3221e', '#f0827d'],
    '--focus-outline-color': 'var(--color-accent)',
    '--focus-outline-width': '2px',
    '--focus-outline-offset': '2px',
    '--radius-inner': '4px',
    '--radius-element': '6px',
    '--radius-container': '10px',
    '--radius-page': '14px',
    '--shadow-low': '0 1px 2px light-dark(#1c1a1714, #00000059)',
    '--shadow-med': '0 6px 18px -6px light-dark(#1c1a1724, #00000080)',
    '--shadow-high': '0 16px 36px -12px light-dark(#1c1a1733, #00000099)',
  },
  components: {
    button: {
      base: {
        borderRadius: 'var(--radius-element)',
        fontWeight: '500',
        letterSpacing: '0em',
      },
      'variant:primary': {
        boxShadow:
          'inset 0 1px 0 light-dark(#ffffff4d, #ffffff38), 0 1px 2px light-dark(#1c1a171f, #00000059)',
      },
      'variant:secondary': {
        backgroundColor: 'var(--color-background-card)',
        borderColor: 'var(--color-border-emphasized)',
      },
    },
    card: {
      base: {
        borderRadius: 'var(--radius-container)',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--color-border)',
      },
    },
    'clickable-card': {
      base: {
        borderRadius: 'var(--radius-container)',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--color-border)',
      },
    },
    'selectable-card': {
      base: {
        borderRadius: 'var(--radius-container)',
      },
    },
    'top-nav': {
      base: {
        backgroundColor: 'var(--color-background-surface)',
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderBottomColor: 'var(--color-border)',
      },
    },
  },
});

export default paperworkTheme;
