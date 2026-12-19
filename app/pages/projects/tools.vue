<template>
  <UPage class="max-lg:px-4 sm:max-lg:px-6">
    <UPageHeader
      title="Tools"
      description="Open-source Python tools for image processing, dataset collection and model evaluation. GitHub stars as of December 19, 2026."
    />
    <UPageBody>
      <DSearchArea
        :data="indexedTools"
        :fields="['repo_id', 'name', 'abstract', 'bio']"
        :store-fields="searchStoreFields"
        :show-result="false"
        @after-search="afterSearch"
      />
      <div class="flex flex-col gap-3">
        <DProjectFilters
          v-model:modality="filterModality"
          :modalities="modalities"
          fixed-sort="Stars"
        />
        <DProjectTaskFilters
          v-model="filterTaskTypeTags"
          v-model:search="searchFilter"
          :items="filteredTaskTypes"
          :result-count="sortedTools.length"
        />
      </div>
      <UEmpty v-if="sortedTools.length === 0" title="No projects found" />
      <UPageGrid v-else>
        <DWorkCard
          v-for="tool in sortedTools"
          :id="tool.repo_id"
          :key="tool.repo_id"
          class="select-none"
          :repo="tool"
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
        <UCheckboxGroup
          v-model="filterTaskTypeTags"
          class="ml-5 select-none"
          indicator="end"
          variant="table"
          :items="filteredTaskTypes"
          :ui="{
            label: 'text-xs'
          }"
        />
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
import OurTools from '@/json/works/tools.json'
import type { DeepGHSProject } from '~/types/projects'

const searchFilter = ref('')
const filterModality = ref('ALL')
const filterTaskTypeTags = ref<string[]>([])

const searchStoreFields = [
  'repo_id',
  'repo_type',
  'name',
  'url',
  'abstract',
  'bio',
  'stars',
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
  new Set(OurTools.flatMap(tool => tool.task_types))
)

const modalities = computed(() => {
  const origin = Array.from(
    new Set(OurTools.flatMap(tool => tool.modality))
  )
  return ['ALL', ...origin]
})

const filteredTaskTypes = computed(() => {
  const filter = searchFilter.value.toLowerCase()
  return taskTypes.filter(taskType =>
    taskType.toLowerCase().includes(filter)
  )
})

const searchTools = ref<Array<DeepGHSProject> | undefined>(undefined)

const indexedTools = computed(() => {
  const tools = OurTools.map((tool, index) => {
    return {
      ...tool,
      id: index,
      repo_type: 'tool' as const,
      name: tool.name || formatRepoName(tool.repo_id)
    }
  })
  return tools
})

const sortedTools = computed(() => {
  const unSorted = searchTools.value || indexedTools.value
  let filtered = unSorted.filter((tool) => {
    return (
      filterTaskTypeTags.value.length === 0
      || tool.task_types?.some(taskType =>
        filterTaskTypeTags.value.includes(taskType)
      )
    )
  })

  if (filterModality.value !== 'ALL') {
    filtered = filtered.filter(tool =>
      tool.modality?.includes(filterModality.value)
    )
  }

  return filtered.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
})

function formatRepoName(repo_id: string): string {
  return repo_id
    .replace('deepghs/', '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase())
}

function afterSearch(result: any) {
  searchTools.value = result
}
</script>
