import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'country-learn',
    compatibilityDate: '2026-12-16',
    assets: {
      notFoundHandling: 'single-page-application',
    },
    domains: ['countries.keanngo.com'],
  },
})
