import path from 'path'

const config = {
  webpack: (config) => {
    config.plugins = config.plugins || []

    config.optimization.providedExports = true

    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, './src/'),
    }

    return config
  },
}

export default config
