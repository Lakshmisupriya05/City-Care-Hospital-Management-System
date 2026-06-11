import type { Config } from 'tailwindcss'
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#0f4c81', light: '#1a6bb5', dark: '#0a3560' },
        accent:  { DEFAULT: '#e63946', dark: '#c1121f' },
        success: { DEFAULT: '#2a9d8f' },
      },
      fontFamily: { sans: ['Inter','system-ui','sans-serif'], display: ['Poppins','system-ui','sans-serif'] },
      boxShadow: { card: '0 1px 3px rgba(0,0,0,0.06),0 1px 2px -1px rgba(0,0,0,0.06)', modal: '0 20px 50px -10px rgba(0,0,0,0.25)' },
      animation: { 'fade-in':'fadeIn 0.2s ease-out', 'slide-up':'slideUp 0.25s ease-out', 'pulse-soft':'pulseSoft 2s infinite' },
      keyframes: {
        fadeIn:    { '0%':{opacity:'0'}, '100%':{opacity:'1'} },
        slideUp:   { '0%':{opacity:'0',transform:'translateY(10px)'}, '100%':{opacity:'1',transform:'translateY(0)'} },
        pulseSoft: { '0%,100%':{opacity:'1'}, '50%':{opacity:'.7'} },
      },
    },
  },
  plugins: [],
}
export default config
