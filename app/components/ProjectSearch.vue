<template>
  <UModal
    v-model:open="open"
    title="Search projects"
    :content="{ onOpenAutoFocus: focusSearch }"
    :ui="{ overlay: 'z-50', content: 'z-50 max-w-2xl rounded-2xl', body: 'min-h-0' }"
    @after:leave="query = ''"
  >
    <template #body>
      <div class="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-3 ring ring-default focus-within:ring-2 focus-within:ring-primary">
        <UIcon name="i-lucide-search" class="size-5 shrink-0 text-muted" />
        <input
          ref="input"
          v-model="query"
          type="search"
          placeholder="Name, task or library"
          aria-label="Project search"
          autocomplete="off"
          maxlength="160"
          class="min-w-0 flex-1 text-base text-highlighted outline-none placeholder:text-muted"
          @keydown.down.prevent="resultAt(0)?.focus()"
          @keydown.enter="openFirst"
        >
      </div>
      <div class="my-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted" role="status">
        <span v-if="status === 'error'">Could not load projects.</span>
        <span v-else-if="status !== 'success'">Loading projects…</span>
        <span v-else-if="!query.trim()">Featured projects</span>
        <span v-else-if="matches.length">{{ matches.length }} {{ matches.length === 1 ? 'match' : 'matches' }}</span>
        <span v-else>No matches. Try another keyword.</span>
        <button v-if="status === 'error'" class="font-semibold text-primary hover:underline" @click="execute()">
          Try again
        </button>
      </div>
      <ul v-if="matches.length" ref="results" class="max-h-[45dvh] overflow-y-auto overscroll-contain">
        <li v-for="(item, index) in matches" :key="item.path">
          <NuxtLink
            :to="item.path"
            :prefetch="false"
            class="group flex min-h-12 items-center gap-2 rounded-lg px-2 py-3 text-sm font-semibold text-highlighted hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:gap-3 sm:px-3 dark:hover:bg-primary-950"
            @keydown.down.prevent="resultAt(index + 1)?.focus()"
            @keydown.up.prevent="(index ? resultAt(index - 1) : input)?.focus()"
            @click="open = false"
          >
            <UIcon :name="projectMeta[item.kind].icon" class="size-5 shrink-0 text-primary" />
            <span class="min-w-0 wrap-anywhere group-hover:text-primary">{{ item.title }}</span>
            <small class="ml-auto text-xs font-medium text-muted">{{ projectMeta[item.kind].label }}</small>
            <UIcon name="i-lucide-arrow-right" class="size-4 shrink-0 text-muted" />
          </NuxtLink>
        </li>
      </ul>
    </template>
    <template #footer>
      <NuxtLink
        :to="{ path: '/projects', query: { q: query.trim() || undefined } }"
        :prefetch="false"
        class="flex min-h-10 items-center gap-2 text-sm font-semibold text-primary hover:underline"
        @click="open = false"
      >
        {{ query.trim() ? 'Search in catalog' : 'Browse all projects' }} <UIcon name="i-lucide-arrow-right" class="size-4" />
      </NuxtLink>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import type { ProjectSearchItem } from '#shared/types/catalog'

const open = defineModel<boolean>('open', { required: true })
const input = useTemplateRef<HTMLInputElement>('input')
const results = useTemplateRef<HTMLUListElement>('results')
const query = ref('')

const { data: projects, status, execute } = useFetch<ProjectSearchItem[]>('/project-search.json', {
  immediate: false,
  server: false
})
watch(open, (visible) => {
  if (visible && (status.value === 'idle' || status.value === 'error')) execute()
}, { immediate: true })

function normalize(value: string) {
  return value.toLowerCase().replace(/^deepghs\//, '').replace(/[-_]+/g, ' ').trim()
}

const matches = computed(() => {
  const rows = projects.value ?? []
  const term = normalize(query.value)
  if (!term) {
    return featuredProjectPaths.flatMap(path => rows.filter(item => item.path === path))
  }

  const words = term.split(/\s+/)
  return rows.flatMap((item) => {
    const title = normalize(item.title)
    const text = title + ' ' + item.kind + ' ' + normalize(item.terms)
    if (!words.every(word => text.includes(word))) return []
    const score = title === term ? 3 : title.startsWith(term) ? 2 : title.includes(term) ? 1 : 0
    return [{ item, score }]
  }).sort((a, b) => b.score - a.score).map(match => match.item)
})

function focusSearch(event: Event) {
  if (!input.value) return
  event.preventDefault()
  input.value.focus()
}

function resultAt(index: number) {
  return results.value?.querySelectorAll('a')[index]
}

function openFirst(event: KeyboardEvent) {
  if (!event.isComposing) resultAt(0)?.click()
}
</script>
