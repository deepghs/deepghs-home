<template>
  <UPageCard
    :class="{ 'lg:col-span-3': detailOpened }"
    :ui="{
      header: 'w-full wrap-anywhere',
      footer: 'w-full wrap-anywhere'
    }"
  >
    <template #header>
      <div>
        <div :id="titleId" class="text-base text-pretty font-semibold text-highlighted">
          {{ repo.name ?? repo.repo_id }}
        </div>
        <div class="text-[15px] text-pretty text-muted mt-1">
          {{ repo.bio }}
        </div>
      </div>
    </template>
    <template #footer>
      <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span v-if="repo.stars != null" class="flex items-center gap-1.5">
            <UIcon name="i-lucide-star" class="size-5 text-primary" />
            {{ repo.stars }} <span class="sr-only">GitHub stars</span>
          </span>
          <span v-if="repo.likes != null" class="flex items-center gap-1.5">
            <UIcon name="basil:heart-solid" class="size-5 text-secondary-300" />
            {{ repo.likes }} <span class="sr-only">likes</span>
          </span>
          <span v-if="repo.downloads != null" class="flex items-center gap-1.5">
            <UIcon name="mdi:download" class="size-5 text-primary-500 dark:text-primary-200" />
            {{ repo.downloads }} <span class="sr-only">downloads</span>
          </span>
        </div>
        <UButton
          size="sm"
          :aria-expanded="detailOpened"
          :aria-controls="detailsId"
          :aria-describedby="titleId"
          @click="detailOpened = !detailOpened"
        >
          {{ detailOpened ? 'Less' : 'More' }}
        </UButton>
      </div>
      <UCollapsible :id="detailsId" :open="detailOpened">
        <template #content>
          <div class="divide-y divide-default">
            <div
              v-for="group in tags"
              :key="group.label"
              class="flex flex-wrap items-center gap-1 py-2"
            >
              <span class="mr-1 text-xs text-muted">{{ group.label }}</span>
              <UBadge
                v-for="tag in group.values"
                :key="tag"
                variant="subtle"
                size="xs"
                class="max-w-full rounded-full whitespace-normal"
              >
                {{ tag }}
              </UBadge>
            </div>
            <p v-if="repo.abstract" class="py-3 text-sm text-toned">
              {{ repo.abstract }}
            </p>
            <div class="flex justify-end pt-3">
              <UButton
                :icon="repo.repo_type === 'tool' ? 'i-simple-icons-github' : 'logos:hugging-face-icon'"
                :to="repoUrl"
                :aria-describedby="titleId"
                size="sm"
                variant="outline"
                trailing-icon="i-lucide-arrow-up-right"
                target="_blank"
              >
                Repo
              </UButton>
            </div>
          </div>
        </template>
      </UCollapsible>
    </template>
  </UPageCard>
</template>

<script setup lang="ts">
import type { DeepGHSProject } from '@/types/projects'

const { repo } = defineProps<{ repo: DeepGHSProject }>()

const titleId = useId()
const detailsId = useId()
const detailOpened = ref(false)

const repoUrl = computed(() => {
  if (repo.url) return repo.url

  const roots: Record<DeepGHSProject['repo_type'], string> = {
    model: 'https://huggingface.co',
    dataset: 'https://huggingface.co/datasets',
    space: 'https://huggingface.co/spaces',
    tool: 'https://github.com'
  }
  return `${roots[repo.repo_type]}/${repo.repo_id}`
})

const tags = computed(() => [
  { label: 'Modality', values: repo.modality },
  { label: 'Task types', values: repo.task_types },
  { label: 'Libraries', values: repo.libraries },
  { label: 'Keywords', values: repo.keywords }
].filter(group => group.values?.length))
</script>
