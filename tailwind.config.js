/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        pantry: {
          bg: '#FBF8F3',       // warm linen canvas
          card: '#FFFEFC',     // soft off-white card
          oat: '#F3EDE2',      // subtle pill/hover surface
          border: '#E5DDD0',   // warm taupe hairline
          ink: '#2F2A24',      // espresso charcoal text
          muted: '#736B60',    // warm stone secondary text
          sage: '#4D6B53',     // primary action green
          'sage-dark': '#3D5742',
          'sage-soft': '#E9EFE9',
          honey: '#C48B28',    // "Use soon" amber
          'honey-soft': '#FBF3E0',
          clay: '#B85C38',     // "Past estimate" terracotta
          'clay-soft': '#F9EAE4',
        },
      },
    },
  },
  plugins: [],
};