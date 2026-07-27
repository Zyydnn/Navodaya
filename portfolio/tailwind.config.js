/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        space: {
          900: '#050810',
          800: '#0a0e17',
          700: '#0f1522',
          600: '#161d2e',
          500: '#212a3e',
        },
        neon: {
          cyan: '#00ffc8',
          purple: '#a78bfa',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
        sans: ['"Space Grotesk"', 'Inter', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        neon: '0 0 12px rgba(0,255,200,0.45), 0 0 40px rgba(0,255,200,0.15)',
        'neon-purple': '0 0 12px rgba(167,139,250,0.45), 0 0 40px rgba(167,139,250,0.15)',
      },
      keyframes: {
        blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
        pulseNode: {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(0,255,200,0.6)' },
          '70%': { boxShadow: '0 0 0 12px rgba(0,255,200,0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        gridScroll: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 60px' },
        },
      },
      animation: {
        blink: 'blink 1s step-end infinite',
        pulseNode: 'pulseNode 2.2s ease-out infinite',
        float: 'float 4s ease-in-out infinite',
        gridScroll: 'gridScroll 6s linear infinite',
      },
    },
  },
  plugins: [],
}
