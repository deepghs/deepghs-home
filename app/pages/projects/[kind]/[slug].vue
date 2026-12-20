<template>
  <article class="detail">
    <SitePageHeader
      :eyebrow="projectMeta[item.kind].label + ' · ' + host"
      :title="item.title"
      :description="item.bio"
    >
      <template #before>
        <nav class="return" aria-label="Project navigation">
          <NuxtLink :to="back" class="site-link" :prefetch="false">
            <UIcon name="i-lucide-arrow-left" />
            {{ origin ? 'Back to results' : projectMeta[item.kind].name }}
          </NuxtLink>
          <ProjectCopy clean />
        </nav>
      </template>
      <template #actions>
        <a v-if="guide.demo" class="site-action" :href="guide.demo.url" target="_blank" rel="noopener">
          <UIcon name="i-lucide-play" /> Try the demo <UIcon name="i-lucide-arrow-up-right" />
        </a>
        <a class="site-action" :class="{ secondary: guide.demo }" :href="item.url" target="_blank" rel="noopener">
          {{ openLabel[item.kind] }} <UIcon name="i-lucide-arrow-up-right" />
        </a>
      </template>
      <template v-if="guide.workflow" #aside>
        <div class="detail-art">
          <ProjectIllustration :scene="guide.workflow.scene" />
          <p>Illustrative preview</p>
        </div>
      </template>
    </SitePageHeader>
    <div class="site-shell">
      <div class="project-content">
        <div class="description">
          <h2>Overview</h2>
          <p class="site-sub">
            {{ item.description }}
          </p>
          <aside class="start">
            <h2><UIcon name="i-lucide-sparkles" />Get started</h2>
            <p class="site-sub">
              {{ guide.tip }}
            </p>
            <pre v-if="item.path === projectLinks.imgutils"><code>from imgutils.detect import detect_faces

faces = detect_faces('art.png')
print(faces)</code></pre>
            <a :href="item.url" class="site-link" target="_blank" rel="noopener">
              {{ item.repoId }} <UIcon name="i-lucide-arrow-up-right" />
            </a>
          </aside>
          <div v-for="group in attributes" :key="group.key" class="attribute">
            <h3>{{ group.label }}</h3>
            <div class="attribute-links">
              <NuxtLink v-for="tag in group.tags" :key="tag" :to="{ path: '/projects/' + item.kind, query: { [group.key]: tag } }" :prefetch="false">
                {{ tag }}
              </NuxtLink>
            </div>
          </div>
        </div>
        <aside class="facts">
          <h2>Project details</h2>
          <dl>
            <div>
              <dt>Repository</dt>
              <dd><a :href="item.url" target="_blank" rel="noopener">{{ item.repoId }} <UIcon name="i-lucide-arrow-up-right" /></a></dd>
            </div>
            <div>
              <dt>License</dt>
              <dd><a :href="item.url" target="_blank" rel="noopener">{{ item.license?.toUpperCase() || 'Check repository' }} <UIcon name="i-lucide-arrow-up-right" /></a></dd>
            </div>
            <div v-if="item.likes !== null">
              <dt><UIcon name="i-lucide-heart" /> Likes</dt>
              <dd>{{ item.likes.toLocaleString('en-US') }}</dd>
            </div>
            <div v-if="item.downloads !== null">
              <dt><UIcon name="i-lucide-download" /> Downloads</dt>
              <dd>{{ item.downloads.toLocaleString('en-US') }}</dd>
            </div>
            <div v-if="item.stars !== null">
              <dt><UIcon name="i-lucide-star" /> Stars</dt>
              <dd>{{ item.stars.toLocaleString('en-US') }}</dd>
            </div>
          </dl>
          <p>Metrics from {{ catalogDate(item.kind) }}. Check the repository for current figures and license terms.</p>
        </aside>
      </div>
      <section v-if="guide.related.length" class="related">
        <div class="site-section-title">
          <h2>Related projects</h2>
          <NuxtLink to="/projects" class="site-link" :prefetch="false">View all <UIcon name="i-lucide-arrow-right" /></NuxtLink>
        </div>
        <div class="related-list">
          <ProjectCard v-for="other in guide.related" :key="other.path" :item="other" :origin="origin" />
        </div>
      </section>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { CatalogItem } from '#shared/types/catalog'

definePageMeta({ key: route => route.path })
const route = useRoute()
const { kind, slug } = route.params
const path = '/projects/' + kind + '/' + slug

// Emit only this project and its recommendations in the prerendered page payload.
const { data, error } = await useAsyncData('project:' + path, async () => {
  const catalog = await $fetch<CatalogItem[]>('/catalog.json')
  const match = catalog.find(row => row.kind === kind && row.slug === slug)
  return match ? { item: match, guide: projectGuide(match, catalog) } : { item: null }
})
if (error.value) throw createError({ statusCode: 503, statusMessage: 'Project catalog unavailable', fatal: true })
if (!data.value?.item) throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })

const { item, guide } = data.value
const host = item.kind === 'tools' ? 'GitHub' : 'Hugging Face'
const openLabel = { models: 'View model', datasets: 'View dataset', spaces: 'Launch Space', tools: 'View on GitHub' }
const attributes = [
  { label: 'Tasks', key: 'task', tags: item.tasks },
  { label: 'Libraries', key: 'library', tags: item.libraries },
  { label: 'Modalities', key: 'modality', tags: item.modalities }
].filter(group => group.tags.length)

const query = useCatalogQuery()
const origin = computed(() => {
  const from = query.value.from
  if (from === 'all' || projectKinds.some(key => key === from)) {
    return { ...listingQuery(query.value), from: String(from) }
  }
  return undefined
})
const back = computed(() => {
  const source = origin.value?.from ?? item.kind
  return {
    path: source === 'all' ? '/projects' : '/projects/' + source,
    query: listingQuery(origin.value ?? {})
  }
})
const canonical = 'https://deepghs.org' + item.path + '/'
const title = item.title + ' · ' + projectMeta[item.kind].label
useHead({ link: [{ rel: 'canonical', href: canonical }] })
useSeoMeta({
  title,
  description: item.bio,
  ogTitle: title + ' · DeepGHS',
  ogDescription: item.bio,
  ogUrl: canonical
})
</script>

<style scoped>
.detail {
  overflow-wrap: anywhere;
}
.return,
.attribute-links,
.start h2,
dt {
  display: flex;
  gap: 10px;
  align-items: center;
}
.return {
  justify-content: space-between;
  flex-wrap: wrap;
}
.detail-art {
  position: relative;
}
.detail-art figure {
  border-radius: 20px;
  box-shadow: var(--site-lift);
}
.detail-art p {
  position: absolute;
  bottom: 13px;
  left: 16px;
  background: #102148c7;
  color: white;
  font-size: 11px;
  font-weight: 500;
  border-radius: 5px;
  padding: 3px 8px;
}
.project-content {
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) minmax(286px, 1fr);
  gap: 8%;
  align-items: start;
  padding: 49px 0 60px;
}
.description > h2 {
  font-size: 27px;
  margin-bottom: 15px;
}
.start {
  background: var(--site-wash);
  padding: 22px 25px 15px;
  border-radius: 16px;
  margin: 27px 0 28px;
  border-left: 4px solid var(--site-cyan);
}
.start h2,
.facts h2 {
  font-size: 19px;
  letter-spacing: -0.03em;
  margin-bottom: 11px;
}
.start h2 span {
  color: var(--site-accent);
}
.start .site-sub {
  font-size: 15px;
}
.start .site-link {
  display: inline-flex;
  margin-top: 5px;
}
.start pre {
  overflow-x: auto;
  margin: 18px 0 9px;
  padding: 18px;
  background: #14264b;
  color: #edfbff;
  border-radius: 11px;
  font-size: 13px;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
}
.attribute {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 11px;
  margin-top: 15px;
  align-items: baseline;
}
.attribute h3 {
  font-size: 14px;
  letter-spacing: -0.02em;
}
.attribute-links {
  gap: 8px;
  flex-wrap: wrap;
}
.attribute-links a {
  border: 1px solid var(--site-line);
  color: var(--site-accent);
  font-size: 12px;
  font-weight: 600;
  border-radius: 8px;
  padding: 6px 9px;
}
.attribute-links a:hover {
  background: var(--site-wash);
  border-color: var(--site-accent);
}
.facts {
  padding: 24px;
  border: 1px solid var(--site-line);
  border-radius: 16px;
}
dl > div {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  align-items: baseline;
  padding: 14px 0;
  font-size: 14px;
}
dl > div + div {
  border-top: 1px solid var(--site-line);
}
dt {
  color: var(--site-muted);
  gap: 7px;
  flex: none;
}
dd {
  font-weight: 600;
  text-align: right;
}
dd a {
  font-size: 13px;
  color: var(--site-accent);
}
dd a:hover {
  text-decoration: underline;
}
.facts p {
  color: var(--site-muted);
  font-size: 12px;
  line-height: 1.65;
  margin-top: 12px;
}
.related {
  border-top: 1px solid var(--site-line);
  padding: 39px 0 65px;
}
.related-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

@media (max-width: 1000px) {
  .project-content {
    gap: 5%;
  }
  .related-list {
    gap: 11px;
  }
}
@media (max-width: 820px) {
  .project-content,
  .related-list {
    grid-template-columns: minmax(0, 1fr);
    gap: 25px;
  }
  .project-content {
    padding: 31px 0 38px;
  }
  .related-list {
    gap: 16px;
  }
  .detail-art {
    max-width: 550px;
  }
}
@media (max-width: 540px) {
  .return .site-link {
    font-size: 12px;
  }
  .return :deep(.site-action) {
    font-size: 12px;
    padding-inline: 9px;
  }
  .site-action {
    padding-inline: 12px;
    gap: 6px;
    font-size: 12px;
    min-height: 42px;
  }
  .start,
  .facts {
    padding: 18px;
  }
  .start .site-link {
    font-size: 12px;
    text-align: left;
  }
  .attribute {
    grid-template-columns: 1fr;
    gap: 7px;
  }
  .related h2 {
    font-size: 21px;
  }
  .related {
    padding: 25px 0 40px;
  }
  .facts dl > div {
    flex-wrap: wrap;
    gap: 6px 12px;
  }
}
</style>
