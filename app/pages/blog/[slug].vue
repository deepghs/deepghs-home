<template>
  <article v-if="article" :id="titleId">
    <SitePageHeader
      :eyebrow="category"
      :title="article.title"
      :description="subtitle"
    >
      <template #actions>
        <div class="byline">
          <UUser
            v-for="author in article.authors"
            :key="author.name"
            v-bind="author"
            size="sm"
          >
            <template v-if="author.name === 'DeepGHS'" #avatar>
              <AppLogo aria-hidden="true" class="size-8 object-cover object-left" />
            </template>
          </UUser>
          <time :datetime="article.date">{{ dateFormat.format(new Date(article.date)) }}</time>
        </div>
      </template>
    </SitePageHeader>

    <div class="site-shell site-section reading-layout">
      <div class="story">
        <ContentRenderer :value="post" class="story-body" />
        <div class="story-actions">
          <NuxtLink to="/blog" class="site-link">
            <UIcon name="i-lucide-arrow-left" /> Back to blog
          </NuxtLink>
          <div class="story-links">
            <button type="button" class="site-link" @click="copyLink">
              <UIcon :name="copied ? 'i-lucide-check' : 'i-lucide-link'" />
              {{ copied ? 'Copied' : 'Copy URL' }}
            </button>
            <a
              v-for="link in socialLinks"
              :key="link.to"
              :href="link.to"
              :aria-label="`DeepGHS on ${link.label}`"
              target="_blank"
              rel="noopener"
            >
              <UIcon :name="link.icon" class="size-5" />
            </a>
          </div>
        </div>
        <p v-if="showManualCopy" role="status" class="site-sub mt-3">
          Couldn't access the clipboard. Select and copy the article link below.
          <span class="block select-all break-all font-medium">{{ articleUrl }}</span>
        </p>
      </div>

      <aside v-if="article.body.toc?.links.length || more?.length" class="article-aside">
        <UContentToc
          v-if="article.body.toc?.links.length"
          :links="article.body.toc.links"
          title="Table of Contents"
          highlight
        />
        <nav v-if="more?.length" class="related" aria-labelledby="related-title">
          <h2 id="related-title">
            More from the blog
          </h2>
          <NuxtLink v-for="entry in more" :key="entry.path" :to="entry.path" :prefetch="false">
            <div>
              <time :datetime="entry.date">{{ dateFormat.format(new Date(entry.date)) }}</time>
              <span>{{ entry.title }}</span>
            </div>
            <UIcon name="i-lucide-arrow-up-right" class="size-5 shrink-0 text-primary" />
          </NuxtLink>
        </nav>
      </aside>
    </div>
  </article>
</template>

<script setup lang="ts">
const slug = useRoute().params.slug
const path = `/blog/${slug}`
const [{ data: article }, { data: more }] = await Promise.all([
  useAsyncData(`blog:post:${slug}`, () =>
    queryCollection('blog').path(path).where('draft', '=', false).first()
  ),
  useAsyncData(`blog:related:${slug}`, () =>
    queryCollection('blog').select('title', 'path', 'date')
      .where('draft', '=', false).where('path', '<>', path)
      .order('date', 'DESC').limit(2).all()
  )
])

if (!article.value) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })
}

// Move the matching Markdown heading's anchor to the page title. Keep all other content intact.
const { body } = article.value
const [heading, ...rest] = body.value
const duplicate = Array.isArray(heading) && heading[0] === 'h1' && heading.length === 3 && heading[2] === article.value.title
const titleId = duplicate && typeof heading[1].id === 'string' ? heading[1].id : undefined
const post = duplicate ? { ...article.value, body: { ...body, value: rest } } : article.value
const category = article.value.category && !['Uncategorized', 'Blog'].includes(article.value.category)
  ? 'Blog · ' + article.value.category
  : 'Blog'
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const title = article.value.seo?.title || article.value.title
const description = article.value.seo?.description || article.value.description
const subtitle = article.value.description?.replace(/[!！.]+$/, '') === article.value.title ? '' : article.value.description
const articleUrl = `https://deepghs.org${article.value.path.replace(/\/+$/, '')}/`

useHead({ link: [{ rel: 'canonical', href: articleUrl }] })
useSeoMeta({
  titleTemplate: '%s · DeepGHS Blog',
  title,
  description,
  ogType: 'article',
  ogUrl: articleUrl,
  ogDescription: description,
  ogTitle: `${title} · DeepGHS Blog`
})

const socialLinks = [
  { label: 'GitHub', icon: 'i-simple-icons-github', to: 'https://github.com/deepghs' },
  { label: 'Hugging Face', icon: 'i-simple-icons-huggingface', to: 'https://huggingface.co/deepghs' },
  { label: 'X', icon: 'i-simple-icons-x', to: 'https://x.com/DeepGHS' }
]

const { copy, copied } = useClipboard()
const showManualCopy = ref(false)
async function copyLink() {
  const success = await copy(articleUrl, {
    title: 'Link copied to clipboard',
    icon: 'i-lucide-copy-check'
  })
  showManualCopy.value = !success
}
</script>

<style scoped>
article {
  scroll-margin-top: 80px;
}
.byline,
.story-actions,
.story-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
.byline {
  gap: 12px 20px;
  font-size: 14px;
  color: var(--site-muted);
}
.reading-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(250px, 28%);
  align-items: start;
  gap: clamp(28px, 6vw, 100px);
}
.story,
.article-aside {
  min-width: 0;
  overflow-wrap: anywhere;
}
.story-body {
  max-width: 72ch;
  font-size: clamp(16px, 1.4vw, 18px);
  line-height: 1.85;
}
.story-body :deep(p) {
  color: var(--site-ink);
  line-height: inherit;
}
.story-body :deep(p:first-child) {
  margin-top: 0;
}
.story-body :deep([id]) {
  scroll-margin-top: 100px;
}
.story-actions {
  justify-content: space-between;
  gap: 12px;
  margin-top: 36px;
  padding-top: 18px;
  border-top: 1px solid var(--site-line);
}
.story-links {
  gap: 2px;
}
.story-links button {
  margin-right: 12px;
}
.story-links a {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  color: var(--site-muted);
}
.story-links a:hover {
  background: var(--site-wash);
  color: var(--site-accent);
}
.related {
  padding: 24px;
  border-radius: 16px;
  background: linear-gradient(135deg, var(--site-wash), var(--site-sky));
}
.related h2 {
  font-size: 19px;
  margin-bottom: 18px;
}
.related a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--site-line);
  font-weight: 600;
}
.related a + a {
  margin-top: 14px;
}
.related a:hover {
  color: var(--site-accent);
}
.related time {
  display: block;
  margin-bottom: 4px;
  color: var(--site-muted);
  font-size: 13px;
  font-weight: 500;
}
@media (max-width: 850px) {
  .reading-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .story-actions {
    margin-top: 24px;
  }
}
</style>
