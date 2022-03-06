module.exports = {
  style: {
    css: {
      loaderOptions: () => {
        return { url: false }
      },
    },
  },
  plugins: [
    {
      plugin: {},
      options: {
        baseUrl: './src',
        source: 'jsconfig',
      },
    },
  ],
}
