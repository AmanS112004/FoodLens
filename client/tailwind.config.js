/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#4C9DB0',     // Moonstone (Buttons, badges, highlights)
          secondary: '#FFEBAF',   // Vanilla (Card backgrounds, hover tags)
          background: '#FCFDC8',  // Cream (Page backgrounds)
          text: '#1C2526',        // Deep Charcoal (Readability, avoids pure black)
          cream: '#FCFDC8',
          moonstone: '#4C9DB0',
          vanilla: '#FFEBAF',
          charcoal: '#1C2526',
          // Lighter accent tones for luxury hierarchy
          cardBg: '#FFFDF0',      // Lighter cream variant for contrast card layout
          darkCream: '#F5F7B4',   // Darker shade of cream for subtle borders
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Sora', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 15px -3px rgba(76, 157, 176, 0.08)',
        card: '0 10px 30px -12px rgba(28, 37, 38, 0.05)',
        premium: '0 20px 40px -10px rgba(76, 157, 176, 0.12)',
        hover: '0 20px 35px -8px rgba(76, 157, 176, 0.18)',
      }
    },
  },
  plugins: [],
}
