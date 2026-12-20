import type { LocationQuery } from 'vue-router'

export function useCatalogQuery() {
  const route = useRoute()
  const nuxt = useNuxtApp()
  // Static pages have no query string. Hydrate that HTML before restoring a shared search.
  const ready = ref(!nuxt.isHydrating || !nuxt.payload.prerenderedAt)
  onMounted(() => {
    ready.value = true
  })
  return computed<LocationQuery>(() => ready.value ? route.query : {})
}
