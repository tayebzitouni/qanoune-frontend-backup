const isProd = process.env.NODE_ENV === 'production'
const host = process.env.NEXT_PUBLIC_HOST

module.exports = {
  // Use the CDN in production and localhost for development.
  assetPrefix: isProd ? 'https://cdn.qanoune.com' : undefined,
}
