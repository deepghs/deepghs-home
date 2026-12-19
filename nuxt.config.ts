// https://nuxt.com/docs/api/configuration/nuxt-config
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
          'app/json/navigation-menu.json',
          'content/**/*.md'
        ]
      },
      icons: ['mdi:location-on-outline', 'lucide:chevron-right', 'lucide:newspaper', 'solar:global-outline', 'basil:heart-solid']
    }
  }
})
