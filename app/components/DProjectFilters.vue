<template>
  <div class="@container flex flex-wrap items-center gap-x-2 gap-y-3 select-none">
    <span :id="labelId" class="@max-xs:text-sm">Modalities:</span>
    <div class="modalities flex" :data-count="modalities.length">
      <DRadioGroup
        v-if="counts"
        v-model="modality"
        class="options"
        :aria-labelledby="labelId"
        orientation="horizontal"
        size="xs"
        :options="modalityOptions"
      >
        <template #right="{ option }">
          <UBadge class="font-bold rounded" size="xs" variant="outline">
            {{ counts[option.value as string] ?? 0 }}
          </UBadge>
        </template>
      </DRadioGroup>
      <URadioGroup
        v-else
        v-model="modality"
        class="w-full"
        :aria-labelledby="labelId"
        orientation="horizontal"
        variant="table"
        size="xs"
        :items="modalities"
        :ui="{ fieldset: 'options h-full min-w-0', item: 'flex-auto items-center' }"
      />
    </div>
    <div v-if="!fixedSort" class="ml-auto flex items-center gap-2 @max-xs:text-sm">
      <span>Sort by:</span>
      <UDropdownMenu :items="sortOptions" :ui="{ content: 'w-34' }">
        <UButton
          class="w-34 @max-lg:min-h-10"
          :label="sort"
          :icon="sortIcons[sort]"
          color="neutral"
          variant="outline"
        />
      </UDropdownMenu>
    </div>
    <span v-else class="ml-auto inline-flex items-center gap-1.5 text-sm text-muted">
      <UIcon :name="fixedSort === 'Stars' ? 'i-lucide-star' : 'basil:heart-solid'" class="size-4" />
      Sorted by {{ fixedSort }}
    </span>
  </div>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const { modalities, counts, fixedSort } = defineProps<{
  modalities: string[]
  counts?: Record<string, number>
  fixedSort?: 'Likes' | 'Stars'
}>()

const modality = defineModel<string>('modality', { required: true })
const sort = defineModel<string>('sort', { default: 'Downloads' })
const labelId = useId()
const modalityOptions = computed(() =>
  modalities.map(value => ({ label: value, value }))
)

const sortIcons: Record<string, string> = {
  Downloads: 'mdi:download',
  Likes: 'basil:heart-solid'
}
const sortOptions: DropdownMenuItem[] = Object.entries(sortIcons).map(([label, icon]) => ({
  label,
  icon,
  onSelect: () => { sort.value = label }
}))
</script>

<style scoped>
@container (width < 50rem) {
  .modalities[data-count="6"] {
    order: 1;
    width: 100%;
    min-height: 2.5rem;
  }
}

@container (width < 45rem) {
  .modalities {
    order: 1;
    width: 100%;
    min-height: 2.5rem;
  }
}

@container (width < 32rem) {
  .modalities :deep(.options) {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .modalities :deep(.options > *) {
    /* The gaps leave room for three items per row. Each row fills the available width. */
    flex: 1 1 25%;
    min-height: 2.5rem;
    margin-inline: 0;
    border-radius: var(--radius-md);
    white-space: nowrap;
  }

  .modalities[data-count="4"] :deep(.options > *) {
    flex-basis: 40%;
  }
}

@container (width < 18rem) {
  .modalities[data-count="6"] :deep(.options > *) {
    flex-basis: 40%;
  }
}
</style>
