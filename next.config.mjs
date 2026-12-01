const stage1 = process.env.STAGE1_EXPORT === '1'

export default {
  poweredByHeader: false,
  serverExternalPackages: ['cheerio'],
  experimental: { cpus: 2 },
  devIndicators: false,
  async rewrites() {
    return [{ source: '/practice', destination: '/practice/index.html' }]
  },
  ...(stage1 ? { output: 'export', trailingSlash: true } : {}),
}
