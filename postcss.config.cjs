// postcss.config.cjs
module.exports = {
  plugins: {
    'postcss-import': {
      path: ['src/styles'],
    },
    'tailwindcss/nesting': {},
    'tailwindcss': {},
    'autoprefixer': {
      grid: 'autoplace',
    },
    ...(process.env.NODE_ENV === 'production'
      ? {
          'cssnano': {
            preset: ['default', {
              discardComments: { removeAll: true },
              normalizeWhitespace: false,
            }],
          },
        }
      : {}),
  },
  map: process.env.NODE_ENV !== 'production',
};
