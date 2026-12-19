<template>
  <div>
    <UPageHero
      :links="bannerLinks"
      class="bg-linear-to-b from-primary-50 to-transparent dark:from-primary-950/50"
      :ui="{
        description: 'mx-auto max-w-4xl text-toned',
        links: 'mx-auto grid max-w-xs grid-cols-2 gap-3 *:justify-center [&>:first-child]:col-span-full max-[360px]:grid-cols-1 sm:flex sm:max-w-none sm:gap-4'
      }"
    >
      <template #title>
        <AppLogo class="mx-auto h-auto w-full max-w-lg" />
        <span class="mt-7 block text-lg tracking-wider text-primary sm:text-2xl">
          {{ indexConfig.banner.subTitle }}
        </span>
      </template>
      <template #description>
        <p>
          {{ indexConfig.banner.description }}
        </p>
      </template>
    </UPageHero>

    <!-- Our Works -->
    <UPageSection id="works" :ui="{ title: 'text-primary' }">
      <template #title>
        {{ indexConfig.works.title }}
      </template>
      <template #description>
        <p>
          {{ indexConfig.works.description }}
        </p>
      </template>
      <template #body>
        <div class="space-y-10">
          <UCard
            v-for="module in featuredWorkModules"
            :key="module.id"
            variant="soft"
            class="space-y-4 rounded-2xl border border-primary-500/20 bg-primary-50/60 dark:bg-primary-950/30"
            :ui="{
              header: 'p-4'
            }"
          >
            <template #header>
              <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 class="text-2xl font-semibold">
                    {{ module.title }}
                  </h3>
                  <p class="text-sm text-toned">
                    {{ module.description }}
                  </p>
                </div>
                <UButton
                  size="md"
                  color="primary"
                  variant="ghost"
                  :to="module.cta.to"
                  :disabled="module.cta.disabled"
                >
                  {{ module.cta.label }}
                </UButton>
              </div>
            </template>
            <UPageGrid v-if="module.repos && module.repos.length">
              <DWorkCard
                v-for="repo in module.repos"
                :key="repo.repo_id"
                :repo="repo"
              />
            </UPageGrid>
            <p
              v-else
              class="text-sm text-toned"
            >
              {{ module.emptyMessage }}
            </p>
          </UCard>
          <p class="text-center text-sm text-muted">
            Likes and downloads are from our November 2025 Hugging Face catalog.
          </p>
        </div>
      </template>
    </UPageSection>

    <UPageSection>
      <UPageCTA
        :title="indexConfig.cta.title"
        variant="subtle"
        :links="ctaLinks"
        class="bg-primary-50 ring-primary-500/20 dark:bg-primary-950/30"
        :ui="{ title: 'text-primary' }"
      >
        <template #description>
          <MDC :value="ctaMD" tag="article" />
        </template>
      </UPageCTA>
    </UPageSection>
  </div>
</template>

<script setup lang="ts">
import indexConfig from '@/json/index/text.json'

import WorksTemplate from '~/json/index/works.json'

import OurDatasets from '~/json/works/datasets.json'
import OurModels from '~/json/works/models.json'
import OurSpaces from '~/json/works/spaces.json'

import type { ButtonProps } from '@nuxt/ui'
import type { DeepGHSProject } from '~/types/projects'
import type { WorkModule } from '~/types'

const bannerLinks: ButtonProps[] = indexConfig.banner.links as ButtonProps[]
const ctaLinks: ButtonProps[] = indexConfig.cta.links as ButtonProps[]

const catalogs: Record<string, DeepGHSProject[]> = {
  datasets: OurDatasets as DeepGHSProject[],
  models: OurModels as DeepGHSProject[],
  spaces: OurSpaces as DeepGHSProject[]
}

const featuredWorkModules: WorkModule[] = WorksTemplate.map(module => ({
  ...module,
  repos: [...(catalogs[module.id] ?? [])]
    .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0) || (b.downloads ?? 0) - (a.downloads ?? 0))
    .slice(0, 3)
    .map(repo => ({
      ...repo,
      name: repo.name ?? repo.repo_id.split('/')[1] ?? repo.repo_id
    }))
}))

const ctaMD = `
**We want YOU if**:  
1. You can code *and* name 10 JoJo stands 💪  
2. You’re ready to build—not just consume—anime tech  

**How to apply**:  
- Pitch us via [Discord](https://discord.gg/EAW4WqFdKY)/[Email](mailto:narugo1992@deepghs.org) with:  
  - Your anime-tech portfolio  
  - What you’ll bring to our dojo 🥋  
- OR: Directly request to join our [HuggingFace Org](https://huggingface.co/deepghs) , with the same things above

*Note: We do light vetting to protect our community—it’s faster than a Naruto run, promise!*  `
</script>
