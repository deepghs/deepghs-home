<template>
  <div>
    <SitePageHeader
      eyebrow="Community"
      title="Blog"
      :description="description"
    />
    <section class="site-shell site-section" aria-labelledby="posts-heading">
      <div class="site-section-title">
        <h2 id="posts-heading" aria-live="polite">
          {{ query ? results.length + (results.length === 1 ? ' result' : ' results') : 'Latest posts' }}
        </h2>
        <div class="post-search" role="search" aria-label="Blog">
          <UIcon name="i-lucide-search" class="size-5 shrink-0" />
          <input
            ref="searchField"
            v-model="search"
            type="search"
            autocomplete="off"
            placeholder="Search articles"
            aria-label="Search articles"
            maxlength="160"
            @keydown.esc="clearSearch"
          >
          <button v-if="search" type="button" aria-label="Clear search" @click="clearSearch">
            <UIcon name="i-lucide-x" class="size-4" />
          </button>
        </div>
      </div>
      <div v-if="error" class="empty-posts" role="alert">
        <p>We couldn’t load the blog.</p>
        <button type="button" class="site-link" @click="refresh()">
          Try again <UIcon name="i-lucide-refresh-cw" />
        </button>
      </div>
      <div v-else-if="results.length" class="post-grid">
        <article v-for="{ post, to, heading, excerpt } in results" :key="post.id">
          <NuxtLink :to="to" class="post-card" :prefetch="false">
            <div class="post-cover">
              <img
                :src="post.image || (post.path === '/blog/hello-world' ? '/images/projects/sky-lab-640.webp' : '/images/projects/evening-station-640.webp')"
                width="640"
                height="427"
                alt=""
              >
            </div>
            <div class="post-body">
              <div class="post-meta">
                <UIcon name="i-lucide-calendar" class="size-4" />
                <time :datetime="post.date">{{ dateFormat.format(new Date(post.date)) }}</time>
                <span v-if="post.category && !['Uncategorized', 'Blog'].includes(post.category)">
                  {{ post.category }}
                </span>
              </div>
              <h3>
                <span>{{ heading[0] }}<mark v-if="heading[1]">{{ heading[1] }}</mark>{{ heading[2] }}</span>
                <UIcon name="i-lucide-arrow-right" class="post-arrow" />
              </h3>
              <p class="site-sub">
                {{ excerpt[0] }}<mark v-if="excerpt[1]">{{ excerpt[1] }}</mark>{{ excerpt[2] }}
              </p>
            </div>
          </NuxtLink>
        </article>
      </div>
      <div v-else class="empty-posts">
        <p>{{ query ? 'No articles found. Try a different search.' : 'No articles yet.' }}</p>
        <button v-if="query" type="button" class="site-link" @click="clearSearch">
          Show all posts <UIcon name="i-lucide-arrow-right" />
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import MiniSearch from 'minisearch'

const description = 'Project updates and stories from the people behind DeepGHS.'
useSeoMeta({ title: 'Blog', description, ogTitle: 'Blog · DeepGHS', ogDescription: description })

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const searchField = useTemplateRef('searchField')
const search = ref('')
const query = computed(() => search.value.trim())

function clearSearch() {
  search.value = ''
  searchField.value?.focus()
}

// Keep the page title and body in one result, with deep links to any subsections.
const { data: sections, error, refresh } = await useAsyncData('blog:sections', () =>
  queryCollectionSearchSections('blog', {
    minHeading: 'h2',
    ignoredTags: ['pre', 'h1'],
    extraFields: ['path', 'image', 'description', 'date', 'category']
  }).where('draft', '=', false).order('date', 'DESC')
)

const index = computed(() => {
  const engine = new MiniSearch({
    fields: ['title', 'content'],
    searchOptions: { prefix: true, fuzzy: 0.2, boost: { title: 2 } }
  })
  engine.addAll(sections.value ?? [])
  return engine
})

const results = computed(() => {
  const rows = sections.value ?? []
  const posts = new Map(rows.filter(row => row.level === 1).map(row => [row.path, row]))
  const byId = new Map(rows.map(row => [row.id, row]))
  const hits = query.value
    ? index.value.search(query.value)
    : [...posts.keys()].map(id => ({ id, terms: [] }))

  return hits.flatMap(({ id, terms }) => {
    const section = byId.get(id)
    const post = section && posts.get(section.path)
    if (!section || !post) return []
    posts.delete(post.path)
    const subtitle = post.description || ''
    const repeatsTitle = subtitle.replace(/[!！.]+$/, '') === post.title
    const summary = repeatsTitle ? post.content.slice(subtitle.length).trim() : subtitle || post.content
    return [{
      post,
      to: section.id,
      heading: highlight(post.title, terms),
      excerpt: highlight(query.value ? section.content : summary, terms, true)
    }]
  })
})

function highlight(text: string, terms: string[], clip = false) {
  const normalized = text.toLowerCase()
  const term = terms.find(word => normalized.includes(word))
  const position = term ? normalized.indexOf(term) : 0
  const start = clip ? Math.max(0, position - 48) : 0
  const end = clip ? start + 160 : text.length
  const prefix = start ? '…' : ''
  const suffix = end < text.length ? '…' : ''
  if (!term) return [text.slice(0, end) + suffix]
  return [
    prefix + text.slice(start, position),
    text.slice(position, position + term.length),
    text.slice(position + term.length, end) + suffix
  ]
}
</script>

<style scoped>
.post-search {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(100%, 345px);
  min-height: 46px;
  padding-inline: 15px 6px;
  border: 1px solid var(--site-line);
  border-radius: 12px;
  color: var(--site-muted);
  background: var(--site-wash);
}
.post-search:focus-within {
  border-color: var(--site-dim);
  box-shadow: 0 0 0 2px var(--site-dim);
}
.post-search input {
  min-width: 0;
  width: 100%;
  padding-block: 10px;
  color: var(--site-ink);
}
.post-search input:focus-visible {
  outline: none;
}
.post-search input::placeholder {
  color: var(--site-muted);
}
.post-search input::-webkit-search-cancel-button {
  display: none;
}
.post-search button {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 8px;
}
.post-search button:hover {
  background: var(--site-sky);
  color: var(--site-accent);
}
.post-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 26px;
}
.post-card {
  display: block;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--site-line);
  border-radius: 18px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.post-cover {
  aspect-ratio: 2.55;
  overflow: hidden;
  background: var(--site-sky);
}
.post-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 38%;
  transition: transform 0.35s;
}
.post-card:is(:hover, :focus-visible) {
  border-color: var(--site-dim);
  box-shadow: var(--site-lift);
}
.post-card:is(:hover, :focus-visible) img {
  transform: scale(1.035);
}
.post-body {
  padding: clamp(19px, 2vw, 28px);
  overflow-wrap: anywhere;
}
.post-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--site-muted);
  font-size: 13px;
  font-weight: 500;
}
.post-meta span:last-child {
  margin-left: auto;
  color: var(--site-accent);
}
.post-body h3 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 13px 0 8px;
  font-size: clamp(21px, 2vw, 27px);
  line-height: 1.2;
  letter-spacing: -0.04em;
}
.post-arrow {
  font-size: 22px;
  flex-shrink: 0;
  color: var(--site-accent);
  transition: transform 0.2s;
}
.post-card:is(:hover, :focus-visible) .post-arrow {
  transform: translateX(3px);
}
.post-card mark {
  background: var(--site-cyan);
  color: #15284e;
  border-radius: 3px;
}
.empty-posts {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding-block: 50px;
  color: var(--site-muted);
  text-align: center;
}
@media (max-width: 720px) {
  .post-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }
  .post-search {
    width: 100%;
  }
  .post-cover {
    aspect-ratio: 2.2;
  }
}
</style>
