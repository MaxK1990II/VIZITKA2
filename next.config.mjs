const stage1 = process.env.STAGE1_EXPORT === '1'

export default {
  poweredByHeader: false,
  serverExternalPackages: ['cheerio'],
  experimental: { cpus: 2 },
  devIndicators: false,
  ...(stage1 ? { output: 'export', trailingSlash: true } : {}),
}
