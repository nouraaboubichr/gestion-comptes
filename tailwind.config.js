module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      colors: { ink: '#19354a', brand: '#087e74', paper: '#f4f6f7' },
      boxShadow: { panel: '0 2px 8px rgba(23, 47, 65, 0.045)' }
    },
  },
  plugins: [],
};
