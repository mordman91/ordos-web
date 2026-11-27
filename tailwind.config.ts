import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F4EFE4',
        'cream-dark': '#EDE5D0',
        dark: '#1E1E1B',
        olive: '#3D4A35',
        'olive-light': '#4E5E44',
        gold: '#C8A84B',
        'gold-light': '#D4B86A',
        tan: '#B8A882',
        'light-tan': '#E8DFC8',
        'mid-tan': '#D0C49E',
        'off-white': '#FDFAF4',
        'green-verified': '#7EC8A0',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
