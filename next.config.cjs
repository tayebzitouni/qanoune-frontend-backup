import path from 'path'

const config = {
  // Keep the review routes warm while the temporary tunnel is being browsed.
  // Next otherwise evicts inactive development pages after roughly 25 seconds
  // and recompiles them on the next navigation.
  onDemandEntries: {
    maxInactiveAge: 60 * 60 * 1000,
    pagesBufferLength: 20,
  },
  webpack: (config, { dev }) => {
    config.plugins = config.plugins || []

    config.optimization.providedExports = true

    // The local review machine has very little free disk space. Next's
    // persistent development cache grew until writes failed with ENOSPC,
    // making first navigation through the Quick Tunnel noticeably slow.
    // Keep the development cache in memory instead of disabling it entirely;
    // production builds keep their normal persistent webpack cache.
    if (dev) config.cache = { type: 'memory' }

    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, './src/'),
    }

    return config
  },
}

export default config
