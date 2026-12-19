<template>
  <UPage class="max-lg:px-4 sm:max-lg:px-6">
    <UPageHeader
      title="Spaces"
      description="Our AI App Spaces on Hugging Face"
    />
    <UPageBody>
      <DSearchArea
        :data="indexedDatasets"
        :fields="['repo_id', 'name', 'abstract', 'bio']"
        :store-fields="searchStoreFields"
        :show-result="false"
        @after-search="afterSearch"
      />
      <div class="flex flex-col gap-3">
        <DProjectFilters
          v-model:modality="filterModality"
          :modalities="modalities"
          :counts="modalityCounts"
          fixed-sort="Likes"
        />
        <DProjectTaskFilters
          v-model="filterTaskTypeTags"
          v-model:search="searchFilter"
          :items="filteredTaskTypes"
          :result-count="sortedDatasets.length"
        />
      </div>
      <UEmpty v-if="sortedDatasets.length === 0" title="No projects found" />
      <UPageGrid v-else>
        <DWorkCard
          v-for="space in sortedDatasets"
          :id="space.repo_id"
          :key="space.repo_id"
          class="select-none"
          :repo="space"
        />
      </UPageGrid>
    </UPageBody>

    <template #left>
      <UPageAside>
        <template #top>
          <UInput
            ref="input"
            v-model="searchFilter"
            variant="soft"
            placeholder="Filter..."
            class="group ml-5"
          >
            <template #trailing>
              <UKbd
                value="/"
                variant="subtle"
                class="ring-muted bg-transparent text-muted"
              />
            </template>
          </UInput>
        </template>
        <DListCheckboxGroup
          v-model="filterTaskTypeTags"
          class="ml-5 select-none"
          indicator="end"
          variant="table"
          :items="filteredTaskTypes"
        >
          <template #right="{ item }">
            <UBadge class="font-bold rounded" size="sm" variant="outline">
              {{ item.rightText }}
            </UBadge>
          </template>
        </DListCheckboxGroup>
      </UPageAside>
    </template>
    <template #right>
      <UPageAside>
        <UPageLinks :links="rightLinks" />
      </UPageAside>
    </template>
  </UPage>
</template>

<script setup lang="ts">
import OurDatasets from '@/json/works/spaces.json'
import type { DeepGHSProject } from '~/types/projects'

const searchFilter = ref('')
const filterModality = ref('ALL')
const filterTaskTypeTags = ref<string[]>([])

const searchStoreFields = [
  'repo_id',
  'repo_type',
  'name',
  'abstract',
  'bio',
  'likes',
  'downloads',
  'keywords',
  'task_types',
  'modality',
  'libraries'
]

const rightLinks = [
  {
    label: 'Space',
    icon: 'mdi:application',
    to: '/projects/spaces'
  },
  {
    label: 'Models',
    icon: 'oui:nav-models',
    to: '/projects/models'
  },
  {
    label: 'Datasets',
    icon: 'solar:database-bold',
    to: '/projects/datasets'
  },
  {
    label: 'Tools',
    icon: 'mdi:tools',
    to: '/projects/tools'
  }
]

const taskTypes = Array.from(
  new Set(OurDatasets.flatMap(space => space.task_types))
)

const taskTypeCounts = computed(() => {
  const map = new Map<string, number>()
  for (const space of OurDatasets) {
    if (Array.isArray(space.task_types)) {
      for (const t of space.task_types) {
        map.set(t, (map.get(t) || 0) + 1)
      }
    }
  }
  return map
})

const modalities = computed(() => {
  const origin = Array.from(
    new Set(OurDatasets.flatMap(space => space.modality))
  )
  return ['ALL', ...origin]
})

const modalityCounts = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = {
    ALL: OurDatasets.length
  }

  for (const space of OurDatasets) {
    const mods = Array.isArray(space.modality)
      ? space.modality
      : space.modality
        ? [space.modality]
        : []

    for (const mod of mods) {
      counts[mod] = (counts[mod] || 0) + 1
    }
  }

  return counts
})

const filteredTaskTypes = computed(() => {
  const filter = searchFilter.value.toLowerCase()
  const filtered = taskTypes.filter(taskType =>
    taskType.toLowerCase().includes(filter)
  )

  return filtered
    .map(taskType => ({
      id: taskType,
      label: taskType,
      count: taskTypeCounts.value.get(taskType) || 0,
      rightText: String(taskTypeCounts.value.get(taskType) || 0)
    }))
    .sort((a, b) => (b.count || 0) - (a.count || 0))
})

const searchDatasets = ref<Array<DeepGHSProject> | undefined>(undefined)

const indexedDatasets = computed(() => {
  const spaces = OurDatasets.map((space, index) => {
    return {
      ...space,
      id: index,
      repo_type: 'space' as const,
      name: formatRepoName(space.repo_id)
    }
  })
  return spaces
})

const sortedDatasets = computed(() => {
  const unSorted = searchDatasets.value || indexedDatasets.value
  let filtered = unSorted.filter((space) => {
    return (
      filterTaskTypeTags.value.length === 0
      || space.task_types?.some(taskType =>
        filterTaskTypeTags.value.includes(taskType)
      )
    )
  })

  if (filterModality.value !== 'ALL') {
    filtered = filtered.filter(space =>
      space.modality?.includes(filterModality.value)
    )
  }

  return filtered.sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
})

function formatRepoName(repo_id: string): string {
  return repo_id
    .replace('deepghs/', '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase())
}

function afterSearch(result: any) {
  searchDatasets.value = result
}
</script>
