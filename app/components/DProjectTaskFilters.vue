<template>
  <div class="space-y-2 lg:hidden">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <USlideover
        v-model:open="open"
        side="left"
        title="Task types"
        description="Show projects matching any selected task."
        :ui="{
          overlay: 'z-50',
          content: 'z-50',
          wrapper: 'pe-8',
          body: 'flex min-h-0 flex-col gap-4 [@media(max-height:24rem)]:gap-2 [@media(max-height:24rem)]:py-2',
          footer: footerPadding
        }"
      >
        <UButton
          icon="i-lucide-list-filter"
          variant="outline"
          class="min-h-10"
        >
          Task types
          <UBadge v-if="selected.length" size="sm" variant="subtle">
            {{ selected.length }}
          </UBadge>
        </UButton>
        <template #body>
          <UInput
            v-model="search"
            type="search"
            icon="i-lucide-search"
            class="w-full shrink-0"
            size="lg"
            aria-label="Search task types"
            placeholder="Search task types"
          />
          <UCheckboxGroup
            v-if="options.length"
            v-model="selected"
            :items="options"
            variant="table"
            class="min-h-0 overflow-y-auto"
            :ui="{ fieldset: 'min-w-0', label: 'wrap-anywhere' }"
          />
          <p v-else class="text-sm text-muted" role="status">
            No matching task types
          </p>
        </template>
        <template #footer>
          <UButton
            color="neutral"
            variant="ghost"
            class="min-h-10"
            :disabled="!selected.length && !search"
            @click="clearTasks"
          >
            Clear all
          </UButton>
          <UButton class="min-h-10 flex-1 justify-center" @click="open = false">
            Show {{ resultLabel }}
          </UButton>
        </template>
      </USlideover>
      <UButton v-if="selected.length" variant="ghost" class="min-h-10" @click="clearTasks">
        Clear all
      </UButton>
      <span v-else class="text-sm text-muted">{{ resultLabel }}</span>
    </div>
    <div v-if="selected.length" class="flex max-h-32 flex-wrap gap-2 overflow-y-auto">
      <UButton
        v-for="task in selected"
        :key="task"
        variant="subtle"
        size="sm"
        class="min-h-9 max-w-full text-left"
        trailing-icon="i-lucide-x"
        :aria-label="`Remove ${task}`"
        @click="selected = selected.filter(item => item !== task)"
      >
        <span class="wrap-anywhere">{{ task }}</span>
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'

const { items, resultCount } = defineProps<{
  items: (string | { id: string, label: string, count: number })[]
  resultCount: number
}>()
const selected = defineModel<string[]>({ required: true })
const search = defineModel<string>('search', { required: true })
const open = ref(false)
const desktop = useMediaQuery('(min-width: 64rem)')

// Keep the actions above the floating Nuxt DevTools controls during local previews.
const footerPadding = import.meta.dev ? 'pb-12' : 'pb-[max(1rem,env(safe-area-inset-bottom))]'

const options = computed(() => items.map(item => typeof item === 'string'
  ? { value: item, label: item }
  : { value: item.id, label: `${item.label} (${item.count})` }
))
const resultLabel = computed(() => `${resultCount} ${resultCount === 1 ? 'result' : 'results'}`)

watch(desktop, (visible) => {
  if (visible) open.value = false
})

function clearTasks() {
  selected.value = []
  search.value = ''
}
</script>
