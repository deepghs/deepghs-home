import { publicCatalog } from './server/utils/catalog'

export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxtjs/mdc'
  ],
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  content: {
    experimental: {
      sqliteConnector: 'native'
    }
  },
  routeRules: {
    '/': { prerender: true }
  },
  compatibilityDate: '2025-11-11',
  nitro: {
    prerender: {
      // Query strings represent a visitor's filters, not individual static pages.
      ignore: [route => route.startsWith('/projects') && route.includes('?')],
      routes: ['/project-search.json', '/catalog.json', ...publicCatalog.map(item => item.path)],
      concurrency: 4,
      failOnError: true
    }
  },
  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },
  icon: {
    clientBundle: {
      scan: {
        globInclude: [
          'app/**/*.vue',
          'app/types/**/*.ts',
          'app/json/index/*.json',
          'app/utils/**/*.ts',
          'content/**/*.md'
        ]
      },
      icons: ['mdi:location-on-outline', 'lucide:chevron-right', 'lucide:newspaper', 'solar:global-outline', 'basil:heart-solid']
    }
  }
})
