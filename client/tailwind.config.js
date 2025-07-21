/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      animation: {
        scroll: "scrolling var(--animation-duration, 40s) var(--animation-direction, forwards) linear infinite",
        shimmer: 'shimmer 1.2s linear infinite',
      },
      keyframes: {
        scrolling: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
         shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      fontFamily: {
        customs: ["CustomFonts", "sans-serif"],
        scustoms:["CustomFontSmall","sans-serif"],
      },
      backgroundImage: {
        'fancy-gradient': 'linear-gradient(341deg, rgba(0, 0, 0, 1) 49%, rgba(61, 23, 102, 1) 72%, rgba(193, 71, 233, 1) 100%)',
       'black-purple-gradient': 'linear-gradient(180deg, rgba(0, 0, 0, 1) 31%, rgba(61, 23, 102, 1) 62%, rgba(133, 49, 173, 1) 89%, rgba(193, 71, 233, 1) 100%)',
       'black-to-purple-up': 'linear-gradient(0deg, rgba(0, 0, 0, 1) 0%, rgba(61, 23, 102, 1) 35%, rgba(129, 12, 168, 1) 100%)',
       'soft-light-top': 'linear-gradient(to top, #dad4ec 0%, #dad4ec 1%, #f3e7e9 100%)',
       'purple-fade': 'linear-gradient(to bottom, #ffffff, #c8c2da, #9687b4, #684f8e, #3d1766)',
      },
      
    },
  },
  plugins: [
    require('tailwind-scrollbar-hide')
  ],
};
