<template>
  <UContainer>
    <UPage v-if="article">
      <UPageHeader
        :title="article.title"
        :description="article.description"
        :ui="{ headline: 'flex flex-col gap-y-8 items-start' }"
      >
        <template #headline>
          <UBreadcrumb
            :items="[
              { label: 'Blog', icon: 'i-lucide-newspaper', to: '/blog' },
              { label: article.title }
            ]"
            class="max-w-full"
          />
          <div class="flex items-center space-x-2">
            <span>
              {{ article.category }}
            </span>
            <span class="text-muted">&middot;&nbsp;&nbsp;<time>{{
              article.date
            }}</time></span>
          </div>
        </template>

        <div class="mt-4 flex flex-wrap items-center gap-6">
          <UUser
            v-for="(author, index) in article.authors"
            :key="index"
            v-bind="author"
            :description="
              author.to ? `@${author.to.split('/').pop()}` : undefined
            "
          />
        </div>
      </UPageHeader>

      <UPage class="lg:gap-24">
        <UPageBody>
          <ContentRenderer v-if="article.body" :value="article" />

          <div class="flex flex-wrap items-center justify-between gap-2 mt-12 not-prose">
            <ULink to="/blog" class="text-primary"> ← Back to blog </ULink>
            <div class="flex justify-end items-center gap-1.5">
              <UButton
                icon="i-lucide-link"
                label="Copy URL"
                variant="ghost"
                color="neutral"
                @click="copyLink"
              />
              <UButton
                v-for="link in socialLinks"
                :key="link.to"
                :icon="link.icon"
                :to="link.to"
                :aria-label="`DeepGHS on ${link.label}`"
                variant="ghost"
                color="neutral"
                target="_blank"
              />
            </div>
          </div>
          <p v-if="showManualCopy" role="status" class="not-prose mt-2 text-sm">
            Couldn't access the clipboard. Select and copy the article link below.
            <span class="block select-all break-all font-medium">{{ articleUrl }}</span>
          </p>
        </UPageBody>

        <template #right>
          <UContentToc
            v-if="article.body && article.body.toc"
            :links="article.body.toc.links"
            title="Table of Contents"
            highlight
          >
            <template #bottom>
              <div class="hidden lg:block space-y-6">
                <UPageLinks title="Links" :links="links" />
                <USeparator type="dashed" />
              </div>
            </template>
          </UContentToc>
        </template>
      </UPage>
    </UPage>
  </UContainer>
</template>

<script setup lang="ts">
const slug = useRoute().params.slug
const { data: article } = await useAsyncData(`blog-${slug}`, () => {
  return queryCollection('blog').path(`/blog/${slug}`).first()
})

const { copy } = useClipboard()

if (!article.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Article not found',
    fatal: true
  })
}

const title = article.value.seo?.title || article.value.title
const description = article.value.seo?.description || article.value.description
const articleUrl = `https://deepghs.org${article.value.path.replace(/\/+$/, '')}/`
const showManualCopy = ref(false)

useHead({
  link: [{ rel: 'canonical', href: articleUrl }]
})

useSeoMeta({
  titleTemplate: '%s · DeepGHS Blog',
  title,
  description,
  ogUrl: articleUrl,
  ogDescription: description,
  ogTitle: `${title} · DeepGHS Blog`
})

const socialLinks = computed(() =>
  !article.value
    ? []
    : [
        {
          label: 'GitHub',
          icon: 'logos:github-icon',
          to: `https://github.com/deepghs`
        },
        {
          label: 'Hugging Face',
          icon: 'logos:hugging-face-icon',
          to: `https://huggingface.co/deepghs`
        },
        {
          label: 'X',
          icon: 'i-simple-icons-x',
          to: `https://x.com/DeepGHS`
        }
      ]
)

async function copyLink() {
  const success = await copy(articleUrl, {
    title: 'Link copied to clipboard',
    icon: 'i-lucide-copy-check'
  })
  showManualCopy.value = !success
}

const links = [
  {
    icon: 'mdi:github',
    label: 'GitHub',
    to: 'https://github.com/deepghs/',
    target: '_blank'
  },
  {
    icon: 'logos:hugging-face-icon',
    label: 'Hugging Face',
    to: 'https://huggingface.co/deepghs',
    target: '_blank'
  }
]
</script>
