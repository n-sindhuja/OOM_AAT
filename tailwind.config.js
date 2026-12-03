/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FFF4DC',
        card: '#FFFDF7',
        muted: '#F3E3C3',
        ink: '#14110F',
        marigold: '#FFB000',
        chili: '#FF4B2B',
        leaf: '#17A34A',
        sky: '#5CC8FF',
        beetroot: '#E8467C',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        brutal: '4px 4px 0px #14110F',
        'brutal-md': '6px 6px 0px #14110F',
        'brutal-lg': '8px 8px 0px #14110F',
        'brutal-sm': '3px 3px 0px #14110F',
      },
      borderWidth: {
        '2.5': '2.5px',
        '3': '3px',
      },
    },
  },
  plugins: [],
};
