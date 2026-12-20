<template>
  <header class="site-head">
    <div class="site-shell flex items-center gap-5">
      <NuxtLink to="/" :prefetch="false" aria-label="DeepGHS home">
        <AppLogo class="brand" />
      </NuxtLink>
      <nav class="desktop-nav" aria-label="Main">
        <NuxtLink to="/" class="nav-anchor" :prefetch="false">Home</NuxtLink>
        <UDropdownMenu :items="projects" :content="{ align: 'start', sideOffset: 15 }" :ui="{ content: 'z-40 w-60' }">
          <button type="button" class="nav-anchor" :aria-current="section === 'projects' ? 'location' : undefined">
            Projects <UIcon name="i-lucide-chevron-down" class="size-3.5" />
          </button>
        </UDropdownMenu>
        <NuxtLink to="/blog" class="nav-anchor" :class="{ current: section === 'blog' }" :prefetch="false">Blog</NuxtLink>
        <UDropdownMenu :items="people" :content="{ align: 'start', sideOffset: 15 }" :ui="{ content: 'z-40 w-48' }">
          <button type="button" class="nav-anchor" :aria-current="communityActive ? 'location' : undefined">
            Community <UIcon name="i-lucide-chevron-down" class="size-3.5" />
          </button>
        </UDropdownMenu>
        <NuxtLink to="/about" class="nav-anchor" :prefetch="false">About</NuxtLink>
      </nav>
      <div class="nav-actions ml-auto">
        <button
          ref="searchButton"
          type="button"
          class="nav-search"
          aria-label="Search projects"
          aria-haspopup="dialog"
          aria-keyshortcuts="/"
          @click="searchOpen = true"
        >
          <UIcon name="i-lucide-search" class="size-4.5" />
          <span class="search-label">Search</span>
          <kbd>/</kbd>
        </button>
        <UColorModeButton color="neutral" variant="ghost" size="lg" class="nav-icon" />
        <a href="https://github.com/deepghs" target="_blank" rel="noopener" class="nav-icon github" aria-label="DeepGHS on GitHub">
          <UIcon name="i-simple-icons-github" class="size-5" />
        </a>
        <USlideover v-model:open="menuOpen" title="DeepGHS" :ui="{ overlay: 'z-50', content: 'z-50' }">
          <button type="button" class="nav-icon mobile-nav" aria-label="Open navigation">
            <UIcon name="i-lucide-menu" class="size-5" />
          </button>
          <template #body>
            <nav aria-label="Mobile" class="grid gap-1">
              <NuxtLink
                v-for="item in mobile"
                :key="item.to"
                :to="item.to"
                :target="item.to.startsWith('https:') ? '_blank' : undefined"
                :prefetch="false"
                class="flex items-center gap-3 rounded-lg p-3 text-sm font-semibold hover:bg-elevated focus-visible:bg-elevated"
                :class="{ 'bg-muted text-primary': isCurrent(item.to) }"
                @click="menuOpen = false"
              >
                <UIcon :name="item.icon" class="size-5 text-primary" /> {{ item.label }}
              </NuxtLink>
            </nav>
          </template>
        </USlideover>
        <ProjectSearch v-model:open="searchOpen" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import community from '~/json/community.json'

const route = useRoute()
const section = computed(() => route.path.split('/')[1])
const communityActive = computed(() => ['members', 'collaborators'].includes(section.value ?? ''))
const menuOpen = ref(false)
const searchOpen = ref(false)
const desktop = useMediaQuery('(min-width: 951px)')
watch(desktop, (wide) => {
  if (wide) menuOpen.value = false
})
watch(() => route.path, () => {
  menuOpen.value = false
  searchOpen.value = false
})

const searchButton = useTemplateRef('searchButton')
const projects = [
  { label: 'All projects', icon: 'i-lucide-layout-grid', to: '/projects', prefetch: false },
  ...projectKinds.map(kind => ({
    label: projectMeta[kind].name,
    icon: projectMeta[kind].icon,
    to: '/projects/' + kind,
    prefetch: false
  }))
]
const people = [
  { label: 'Members', icon: 'i-lucide-users', to: '/members' },
  { label: 'Collaborators', icon: 'i-lucide-handshake', to: '/collaborators' },
  { label: 'Discord', icon: 'i-simple-icons-discord', to: community.discord, target: '_blank' }
]
const mobile = [
  { label: 'Home', icon: 'i-lucide-house', to: '/' },
  ...projects,
  { label: 'Blog', icon: 'i-lucide-newspaper', to: '/blog' },
  ...people,
  { label: 'About', icon: 'i-lucide-info', to: '/about' },
  { label: 'GitHub', icon: 'i-simple-icons-github', to: 'https://github.com/deepghs' }
]

function isCurrent(to: string) {
  if (to === '/projects' || to === '/') return route.path.replace(/\/$/, '') === to.replace(/\/$/, '')
  return route.path === to || route.path.startsWith(to + '/')
}

function openSearch(event: KeyboardEvent) {
  if (event.key !== '/' || event.isComposing || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
  if (menuOpen.value || searchOpen.value) return
  if (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable],[role=menu],[role=dialog]')) return
  event.preventDefault()
  searchButton.value?.focus({ preventScroll: true })
  searchOpen.value = true
}
onMounted(() => window.addEventListener('keydown', openSearch))
onUnmounted(() => window.removeEventListener('keydown', openSearch))
</script>

<style scoped>
.site-head {
  position: sticky;
  top: 0;
  background: color-mix(in srgb, var(--site-paper) 96%, transparent);
  border-bottom: 1px solid var(--site-line);
  z-index: 30;
  backdrop-filter: blur(15px);
}
.site-head > .site-shell {
  min-height: 74px;
}
.brand {
  width: 166px;
  display: block;
  height: auto;
}
.desktop-nav,
.nav-actions,
.nav-icon,
.nav-anchor,
.nav-search {
  display: flex;
  align-items: center;
  gap: 8px;
}
.desktop-nav {
  gap: clamp(16px, 2.2vw, 36px);
  margin-left: clamp(6px, 3.2vw, 48px);
}
.nav-anchor {
  gap: 5px;
  padding: 10px 0;
  font-size: 14px;
  letter-spacing: -0.02em;
  font-weight: 600;
  color: var(--site-muted);
}
.nav-anchor[aria-current],
.nav-anchor.current,
.nav-anchor:hover,
.nav-anchor[data-state='open'],
.nav-icon:hover {
  color: var(--site-accent);
}
.nav-search {
  height: 36px;
  min-width: 135px;
  border: 1px solid var(--site-line);
  border-radius: 9px;
  background: var(--site-wash);
  padding: 0 9px;
  color: var(--site-muted);
  font-size: 13px;
  margin-right: 6px;
}
.nav-search kbd {
  background: var(--site-paper);
  font-size: 11px;
  width: 18px;
  border: 1px solid var(--site-line);
  text-align: center;
  border-radius: 5px;
  margin-left: auto;
}
.nav-icon {
  justify-content: center;
  color: var(--site-ink);
  width: 38px;
  height: 38px;
  border-radius: 9px;
  flex-shrink: 0;
}
.nav-icon:hover,
.nav-search:hover {
  background: var(--site-sky);
}
.mobile-nav {
  display: none;
}
@media (min-width: 951px) and (max-height: 850px) {
  .site-head > .site-shell {
    min-height: 68px;
  }
}
@media (max-width: 1120px) {
  .desktop-nav {
    margin-left: 8px;
    gap: 20px;
  }
  .nav-search {
    width: 38px;
    min-width: 0;
    margin: 0;
  }
  .search-label,
  .nav-search kbd {
    display: none;
  }
}
@media (max-width: 950px) {
  .desktop-nav {
    display: none;
  }
  .mobile-nav {
    display: flex;
  }
  .site-head > .site-shell {
    min-height: 64px;
    gap: 8px;
  }
  .brand {
    width: min(40vw, 145px);
  }
  .nav-actions {
    gap: 2px;
  }
  .nav-search {
    border: 0;
    background: transparent;
    color: var(--site-ink);
  }
  .nav-icon,
  .nav-search {
    width: 40px;
    height: 42px;
    justify-content: center;
  }
}
@media (max-width: 640px) {
  .github {
    display: none;
  }
}
</style>
