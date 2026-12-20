<template>
  <UApp>
    <NuxtLayout name="default">
      <SitePageHeader
        :eyebrow="'Error ' + error.statusCode"
        :title="missing ? 'Page not found' : 'Unable to load this page'"
        :description="missing ? 'This page may have moved. Browse the project catalog or start again from the homepage.' : 'Please try again in a moment.'"
      >
        <template #actions>
          <a class="site-action" href="/" @click.prevent="clearError({ redirect: '/' })">
            Back to home <UIcon name="i-lucide-arrow-right" />
          </a>
          <a class="site-action secondary" href="/projects" @click.prevent="clearError({ redirect: '/projects' })">
            Explore projects
          </a>
        </template>
      </SitePageHeader>
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
const missing = error.statusCode === 404
useSeoMeta({
  title: missing ? 'Page not found · DeepGHS' : 'Unable to load page · DeepGHS',
  robots: 'noindex'
})
</script>
