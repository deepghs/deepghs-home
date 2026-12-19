<template>
  <UPage class="max-lg:px-4 sm:max-lg:px-6">
    <UPageHeader
      title="Models"
      description="models for distinguishing anime from real images, categorizing artwork styles, detecting anthropomorphic characters, predicting visual appeal, and recognizing decade-specific styles"
    />
    <UPageBody>
      <DSearchArea
        :data="indexedModels"
        :fields="['repo_id', 'name', 'abstract', 'bio']"
        :store-fields="searchStoreFields"
        :show-result="false"
        @after-search="afterSearch"
      />
      <div class="flex flex-col gap-3">
        <DProjectFilters
          v-model:modality="filterModality"
          v-model:sort="currentSortMode"
          :modalities="modalities"
          :counts="modalityCounts"
        />
        <DProjectTaskFilters
          v-model="filterTaskTypeTags"
          v-model:search="searchFilter"
          :items="filteredTaskTypes"
          :result-count="sortedModels.length"
        />
      </div>
      <UEmpty v-if="sortedModels.length === 0" title="No projects found" />
      <UPageGrid v-else>
        <DWorkCard
          v-for="model in sortedModels"
          :id="model.repo_id"
          :key="model.repo_id"
          class="select-none"
          :repo="model"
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
import OurModels from '@/json/works/models.json'
import type { DeepGHSProject } from '~/types/projects'

const currentSortMode = ref('Downloads')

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
  new Set(OurModels.flatMap(model => model.task_types))
)

const taskTypeCounts = computed(() => {
  const map = new Map<string, number>()
  for (const model of OurModels) {
    if (Array.isArray(model.task_types)) {
      for (const t of model.task_types) {
        map.set(t, (map.get(t) || 0) + 1)
      }
    }
  }
  return map
})

const modalities = computed(() => {
  const origin = Array.from(
    new Set(OurModels.flatMap(model => model.modality))
  )
  return ['ALL', ...origin]
})

const modalityCounts = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = {
    ALL: OurModels.length
  }

  for (const model of OurModels) {
    const mods = Array.isArray(model.modality)
      ? model.modality
      : model.modality
        ? [model.modality]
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

const searchModels = ref<Array<DeepGHSProject> | undefined>(undefined)

const indexedModels = computed(() => {
  const datasets = OurModels.map((model, index) => {
    return {
      ...model,
      id: index,
      repo_type: 'model' as const,
      name: formatRepoName(model.repo_id)
    }
  })
  return datasets
})

const sortedModels = computed(() => {
  const unSorted = searchModels.value || indexedModels.value
  let filtered = unSorted.filter((model) => {
    return (
      filterTaskTypeTags.value.length === 0
      || model.task_types?.some(taskType =>
        filterTaskTypeTags.value.includes(taskType)
      )
    )
  })

  if (filterModality.value !== 'ALL') {
    filtered = filtered.filter(model =>
      model.modality?.includes(filterModality.value)
    )
  }

  if (currentSortMode.value === 'Likes') {
    return filtered.sort((a, b) => {
      if (b.likes == a.likes) {
        return (b.downloads || 0) - (a.downloads || 0)
      } else {
        return (b.likes || 0) - (a.likes || 0)
      }
    })
  } else {
    return filtered.sort((a, b) => {
      if (b.downloads == a.downloads) {
        return (b.likes || 0) - (a.likes || 0)
      } else {
        return (b.downloads || 0) - (a.downloads || 0)
      }
    })
  }
})

function formatRepoName(repo_id: string): string {
  return repo_id
    .replace('deepghs/', '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase())
}

function afterSearch(result: any) {
  searchModels.value = result
}
</script>
