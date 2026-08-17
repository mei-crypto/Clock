/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          deep: '#0b0d12',
          bg: '#111318',
          card: '#171921',
          line: 'rgba(255,255,255,0.07)',
          border: 'rgba(255,255,255,0.10)',
        },
        accent: {
          blue: '#0a84ff',
          blueDim: 'rgba(10,132,255,0.16)',
          gold: '#d4b27a',
          goldDim: 'rgba(212,178,122,0.18)',
        },
        text: {
          primary: '#f2f4f7',
          secondary: '#a1a6b1',
          tertiary: '#5f6470',
          quaternary: '#3a3e47',
        },
      },
      fontFamily: {
        display: ['"SF Pro Display"', '"HarmonyOS Sans SC"', '"PingFang SC"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        body: ['"SF Pro Text"', '"HarmonyOS Sans SC"', '"PingFang SC"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"SF Mono"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 0 rgba(255,255,255,0.04) inset, 0 20px 50px -20px rgba(0,0,0,0.5)',
        ring: '0 0 0 1px rgba(255,255,255,0.06), 0 2px 10px rgba(0,0,0,0.3)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'ring-breathe': 'ringBreathe 8s cubic-bezier(0.45,0,0.55,1) infinite',
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.22,1,0.36,1)',
        'fade-in': 'fadeIn 0.5s cubic-bezier(0.22,1,0.36,1)',
      },
      keyframes: {
        ringBreathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.5' },
          '50%': { transform: 'scale(1.03)', opacity: '0.85' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
