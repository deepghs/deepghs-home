<template>
  <div class="bg-linear-to-b from-primary-50 to-transparent to-80% dark:from-primary-950/50">
    <UContainer class="max-w-5xl py-12 sm:py-20">
      <h1 class="text-4xl font-bold tracking-tight text-primary sm:text-5xl">
        Projects
      </h1>
      <p class="mt-4 max-w-2xl text-lg text-pretty text-toned">
        {{ description }}
      </p>
      <div class="mt-9 grid gap-4 sm:grid-cols-2 sm:gap-6">
        <NuxtLink
          v-for="category in categories"
          :key="category.to"
          :to="category.to"
          class="group rounded-2xl bg-default p-6 ring ring-default transition-shadow hover:shadow-md hover:ring-primary-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:p-8"
        >
          <div class="flex items-center gap-4">
            <span class="rounded-xl bg-primary-50 p-3 text-primary dark:bg-primary-950">
              <UIcon :name="category.icon" class="block size-6" />
            </span>
            <h2 class="text-xl font-semibold text-highlighted group-hover:text-primary">
              {{ category.label }}
            </h2>
            <UIcon name="i-lucide-arrow-right" class="ml-auto size-5 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </div>
          <p class="mt-4 text-pretty leading-relaxed text-toned">
            {{ category.description }}
          </p>
        </NuxtLink>
      </div>
    </UContainer>
  </div>
</template>

<script setup lang="ts">
import navigation from '~/json/navigation-menu.json'

const categories = navigation.find(item => item.label === 'Projects')?.children
const description = 'Try a demo in your browser or explore the datasets, models and Python tools behind our anime projects.'

useSeoMeta({
  title: 'Projects · DeepGHS',
  description,
  ogTitle: 'Projects · DeepGHS',
  ogDescription: description
})
</script>
