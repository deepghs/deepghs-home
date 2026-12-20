<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
import { banner } from '~/json/index/text.json'

useHead({
  titleTemplate: title => title && title !== 'DeepGHS' ? title + ' · DeepGHS' : 'DeepGHS',
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

const title = 'DeepGHS'
const description = banner.description
const image = 'https://deepghs.org/images/projects/sky-lab-1280.webp'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: image,
  twitterImage: image,
  twitterCard: 'summary_large_image'
})
</script>
