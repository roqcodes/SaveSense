/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}', './contexts/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        charcoal: '#181817',
        'charcoal-soft': '#242422',
        'charcoal-border': '#32322F',
        'ink-muted': '#A6A49E',
        stone: '#F2EFE9',
        'stone-card': '#FFFFFF',
        'stone-tint': '#E6E1D8',
        ink: '#181817',
        'ink-secondary': '#5E5C56',
        terracotta: '#9A2F10',
        'terracotta-soft': '#F8E3DC',
      },
      fontFamily: {
        sans: ['PlusJakartaSans_400Regular'],
        'sans-medium': ['PlusJakartaSans_500Medium'],
        'sans-semibold': ['PlusJakartaSans_600SemiBold'],
        'sans-bold': ['PlusJakartaSans_700Bold'],
        mono: ['JetBrainsMono_400Regular'],
        'mono-medium': ['JetBrainsMono_500Medium'],
      },
      borderRadius: {
        sheet: '28px',
        card: '20px',
      },
    },
  },
  plugins: [],
};