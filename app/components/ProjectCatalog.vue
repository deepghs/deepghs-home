<template>
  <div>
    <SitePageHeader eyebrow="Open-source catalog" :title="title" :description="description">
      <template #aside>
        <div class="project-search" role="search" aria-label="Project catalog">
          <UIcon name="i-lucide-search" />
          <input
            v-model="keyword"
            aria-label="Search projects by keyword, task or library"
            type="search"
            maxlength="160"
            placeholder="Name, task or library"
          >
        </div>
      </template>
      <template #bottom>
        <nav class="categories" aria-label="Project categories">
          <NuxtLink
            v-for="tab in categories"
            :key="tab.path"
            :to="{ path: tab.path, query: tab.key === kind ? query : keyword ? { q: keyword } : {} }"
            :aria-current="tab.key === kind ? 'page' : undefined"
            :prefetch="false"
          >
            {{ tab.text }} <span v-if="!error">{{ tab.count }}</span>
          </NuxtLink>
        </nav>
      </template>
    </SitePageHeader>

    <div v-if="error" class="site-shell site-section">
      <div class="no-match" role="alert">
        <h2>Could not load the project catalog</h2>
        <button class="site-action small" @click="refresh()">
          Try again
        </button>
      </div>
    </div>
    <div v-else class="site-shell catalog-body">
      <aside class="filter-column" aria-label="Filter projects">
        <div class="filter-header">
          <h2><UIcon name="i-lucide-sliders-horizontal" />Filters</h2>
          <button v-if="hasFilters" class="site-link" @click="reset">
            Clear all
          </button>
        </div>
        <ProjectRefine ref="sidebar" :active="active" :groups="facets" @toggle="toggle" />
      </aside>

      <section aria-label="Project results">
        <div class="results-tools">
          <h2 ref="resultCount" tabindex="-1" aria-live="polite">
            {{ results.length }} {{ results.length === 1 ? 'project' : 'projects' }}
          </h2>
          <USlideover
            v-model:open="filtersOpen"
            title="Filters"
            :ui="{ overlay: 'z-50', content: 'z-50 w-full max-w-sm', footer: footerPadding }"
          >
            <button class="site-action small secondary open-filter">
              <UIcon name="i-lucide-sliders-horizontal" />
              Filters{{ chips.length ? ' (' + chips.length + ')' : '' }}
            </button>
            <template #body>
              <div v-if="draftKeyword || draftChips.length" class="applied" aria-label="Selected filters">
                <button v-if="draftKeyword" aria-label="Remove search term" @click="draftKeyword = ''">
                  <span>“{{ draftKeyword }}”</span><UIcon name="i-lucide-x" />
                </button>
                <button
                  v-for="chip in draftChips"
                  :key="chip.key + chip.label"
                  :aria-label="'Remove ' + chip.label"
                  @click="editDraft(chip.key, chip.label)"
                >
                  <span>{{ chip.label }}</span><UIcon name="i-lucide-x" />
                </button>
              </div>
              <ProjectRefine ref="drawer" :active="draft" :groups="facets" @toggle="editDraft" />
            </template>
            <template #footer>
              <button class="site-link" @click="clearDraft">
                Clear all
              </button>
              <button class="site-action small ml-auto" aria-live="polite" @click="applyDraft">
                Show {{ draftCount }} {{ draftCount === 1 ? 'result' : 'results' }}
              </button>
            </template>
          </USlideover>
          <label class="sort-control">
            <UIcon name="i-lucide-arrow-down-wide-narrow" />
            <select v-model="sort" aria-label="Sort by">
              <option v-for="option in sorts" :key="option.id" :value="option.id">{{ option.label }}</option>
            </select>
          </label>
          <ProjectCopy compact />
        </div>

        <div v-if="hasFilters" class="applied" aria-label="Active filters">
          <button v-if="keyword" aria-label="Remove search term" @click="keyword = ''">
            <span>“{{ keyword }}”</span><UIcon name="i-lucide-x" />
          </button>
          <button
            v-for="chip in chips"
            :key="chip.key + chip.label"
            :aria-label="'Remove ' + chip.label"
            @click="toggle(chip.key, chip.label)"
          >
            <span>{{ chip.label }}</span><UIcon name="i-lucide-x" />
          </button>
          <button class="clear" @click="reset">
            Clear all
          </button>
        </div>

        <div v-if="results.length" class="card-list">
          <ProjectCard
            v-for="item in visible"
            :key="item.path"
            :item="item"
            :origin="origin"
            :hint="active.library[0] || keyword.trim()"
          />
        </div>
        <div v-else class="no-match">
          <UIcon name="i-lucide-search-x" class="size-9 text-primary" />
          <h2>No projects found</h2>
          <p class="site-sub">
            Try a broader keyword or remove a filter.
          </p>
          <button class="site-action small" @click="reset">
            Clear all filters
          </button>
        </div>

        <nav v-if="pages > 1" class="page-links" aria-label="Pagination">
          <button class="site-action secondary small" :disabled="page <= 1" @click="paginate(page - 1)">
            <UIcon name="i-lucide-arrow-left" />Back
          </button>
          <span aria-live="polite">{{ page }} / {{ pages }}</span>
          <button class="site-action secondary small" :disabled="page >= pages" @click="paginate(page + 1)">
            Next<UIcon name="i-lucide-arrow-right" />
          </button>
        </nav>
        <p class="snapshot-note">
          Catalog snapshot · {{ snapshot }}
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import type { CatalogItem, CatalogKind } from '#shared/types/catalog'
import type { FilterKey, SelectedFilters } from '~/utils/projectFilters'

const { kind } = defineProps<{ kind?: CatalogKind }>()
const title = kind ? projectMeta[kind].name : 'Projects'
const description = kind ? projectMeta[kind].caption : 'Explore anime models, datasets, interactive demos and Python tools.'
useSeoMeta({ title, description, ogTitle: title + ' · DeepGHS', ogDescription: description })

const route = useRoute()
const router = useRouter()
const query = useCatalogQuery()
const { data: catalog, error, refresh } = await useFetch<CatalogItem[]>('/catalog.json', {
  default: () => []
})
const categories = computed(() => [
  { key: undefined, text: 'All', path: '/projects', count: catalog.value.length },
  ...projectKinds.map(key => ({
    key,
    text: projectMeta[key].name,
    path: '/projects/' + key,
    count: catalog.value.filter(item => item.kind === key).length
  }))
])
const snapshot = kind
  ? (kind === 'tools' ? 'GitHub' : 'Hugging Face') + ' · ' + catalogDate(kind)
  : 'Hugging Face · ' + catalogDate('models') + ' / GitHub · ' + catalogDate('tools')

const featuredRank = new Map(featuredProjectPaths.map((path, index) => [path, index]))
const rows = computed(() => catalog.value.filter(item => !kind || item.kind === kind))
const ordered = computed(() => rows.value.toSorted((a, b) =>
  (featuredRank.get(a.path) ?? featuredRank.size) - (featuredRank.get(b.path) ?? featuredRank.size)
))
const facets = computed(() => makeFacets(rows.value))
const sorts = sortChoices(kind)
const sort = computed({
  get: () => sorts.find(option => option.id === query.value.sort)?.id ?? 'relevance',
  set: value => change({ sort: value })
})
const active = computed(() => selectedFilters(query.value, facets.value))
const chipsFor = (values: SelectedFilters) => facets.value.flatMap(({ key }) => values[key].map(label => ({ key, label })))
const chips = computed(() => chipsFor(active.value))
const keyword = computed({
  get: () => typeof query.value.q === 'string' ? query.value.q.slice(0, 160) : '',
  set: value => change({ q: value })
})
const hasFilters = computed(() => !!keyword.value || !!chips.value.length)

function filtered(term: string, filters: SelectedFilters) {
  return searchCatalog(ordered.value, term).filter(item => matchesFacets(item, filters))
}

const results = computed(() => sortCatalog(filtered(keyword.value, active.value), sort.value))
const size = 12
const resultCount = useTemplateRef('resultCount')
const pages = computed(() => Math.max(1, Math.ceil(results.value.length / size)))
const page = computed(() => {
  const value = Number(query.value.page)
  return Number.isSafeInteger(value) && value > 0 ? Math.min(pages.value, value) : 1
})
const visible = computed(() => results.value.slice((page.value - 1) * size, page.value * size))
const origin = computed(() => ({ ...listingQuery(query.value), from: kind ?? 'all' }))

function change(patch: Record<string, string | string[]>) {
  const next = listingQuery({ ...query.value, page: undefined, ...patch })
  if (next.sort === 'relevance') delete next.sort
  if (next.page === '1') delete next.page
  return router.replace({ path: route.path, query: next })
}

function toggled(values: string[], value: string) {
  return values.includes(value) ? values.filter(v => v !== value) : [...values, value]
}

function toggle(key: FilterKey, value: string) {
  change({ [key]: toggled(active.value[key], value) })
}

const sidebar = useTemplateRef('sidebar')
function reset() {
  sidebar.value?.clearSearch()
  router.replace({ path: route.path, query: {} })
}

async function paginate(next: number) {
  await change({ page: String(next) })
  resultCount.value?.focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: 'instant' })
}

// Keep drafts off the URL until Apply. Closing the drawer discards pending changes.
const filtersOpen = ref(false)
const desktop = useMediaQuery('(min-width: 861px)')
const footerPadding = import.meta.dev ? 'pb-12' : 'pb-[max(1rem,env(safe-area-inset-bottom))]'
const drawer = useTemplateRef('drawer')
const draft = ref<SelectedFilters>({ task: [], library: [], modality: [] })
const draftKeyword = ref('')
const draftChips = computed(() => chipsFor(draft.value))
const draftCount = computed(() => filtered(draftKeyword.value, draft.value).length)

watch(desktop, (wide) => {
  if (wide) filtersOpen.value = false
})
watch(filtersOpen, (open) => {
  if (!open) return
  draftKeyword.value = keyword.value
  draft.value = { ...active.value }
})

function editDraft(key: FilterKey, value: string) {
  draft.value[key] = toggled(draft.value[key], value)
}

function clearDraft() {
  drawer.value?.clearSearch()
  draftKeyword.value = ''
  draft.value = { task: [], library: [], modality: [] }
}

function applyDraft() {
  filtersOpen.value = false
  change({ q: draftKeyword.value, ...draft.value })
}
</script>

<style scoped>
.project-search,
.categories,
.categories a,
.results-tools,
.filter-header,
.filter-header h2,
.sort-control,
.applied,
.applied button,
.page-links {
  display: flex;
  align-items: center;
  gap: 10px;
}
.project-search {
  width: 100%;
  border-radius: 13px;
  border: 1px solid color-mix(in srgb, var(--site-dim) 44%, var(--site-line));
  box-shadow: 0 6px 16px #2f52b309;
  background: var(--site-paper);
  padding: 14px 16px;
}
.project-search:focus-within,
.sort-control:focus-within {
  border-color: var(--site-dim);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--site-dim) 20%, transparent);
}
.project-search > span {
  flex: none;
  font-size: 20px;
  color: var(--site-muted);
}
.project-search input {
  color: var(--site-ink);
  font-size: 15px;
  font-weight: 500;
  width: 100%;
  min-width: 0;
  outline: none;
}
.project-search input::placeholder {
  color: var(--site-muted);
}
.categories {
  gap: clamp(20px, 3.3vw, 48px);
  flex-wrap: wrap;
}
.categories a {
  color: var(--site-muted);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.02em;
  padding-block: 13px;
  border-bottom: 3px solid transparent;
  margin-bottom: -1px;
}
.categories a:hover,
.categories a[aria-current] {
  color: var(--site-accent);
  border-color: var(--site-accent);
}
.categories a span {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--site-muted);
  border: 1px solid var(--site-line);
  background: var(--site-paper);
  border-radius: 7px;
  padding: 2px 7px;
}
.categories a[aria-current] span {
  background: var(--site-accent);
  color: var(--site-paper);
  border-color: transparent;
}
.catalog-body {
  display: grid;
  grid-template-columns: 242px minmax(0, 1fr);
  gap: clamp(25px, 4vw, 60px);
  padding-block: 32px 68px;
}
.filter-column {
  min-width: 0;
  border-right: 1px solid var(--site-line);
  padding-right: 24px;
}
.filter-header {
  justify-content: space-between;
  min-height: 40px;
  margin-bottom: 22px;
}
.filter-header h2 {
  font-size: 16px;
  letter-spacing: -0.03em;
}
.filter-header h2 span {
  font-size: 17px;
}
.filter-header button {
  font-size: 12px;
}
.results-tools {
  flex-wrap: wrap;
  margin-bottom: 21px;
}
.results-tools h2 {
  font-size: 18px;
  letter-spacing: -0.035em;
  margin-right: auto;
}
.sort-control {
  gap: 7px;
  min-height: 40px;
  padding: 0 10px 0 13px;
  border: 1px solid var(--site-line);
  background: var(--site-paper);
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  min-width: 0;
}
.sort-control > span {
  font-size: 17px;
}
.sort-control select {
  min-width: 0;
  background: var(--site-paper);
  color: var(--site-ink);
  cursor: pointer;
  font: inherit;
  padding: 6px 3px;
  outline: none;
}
.open-filter {
  display: none;
}
.applied {
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 17px;
}
.applied button {
  border-radius: 8px;
  background: var(--site-wash);
  color: var(--site-accent);
  padding: 7px 10px;
  font-size: 12px;
  font-weight: 600;
  overflow-wrap: anywhere;
  max-width: 100%;
  text-align: left;
  cursor: pointer;
}
.applied button:hover {
  background: var(--site-sky);
}
.applied button span:last-child {
  flex: none;
  font-size: 14px;
}
.applied .clear {
  display: none;
  background: transparent;
}
.card-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.no-match {
  border-radius: 18px;
  text-align: center;
  padding: 50px 18px;
  background: var(--site-wash);
}
.no-match h2 {
  margin: 11px 0 7px;
  font-size: 22px;
}
.no-match button {
  margin-top: 17px;
}
.page-links {
  justify-content: center;
  margin-top: 30px;
  gap: 18px;
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.page-links button[disabled] {
  cursor: default;
  opacity: 0.45;
  box-shadow: none;
}
.snapshot-note {
  font-size: 12px;
  text-align: center;
  color: var(--site-muted);
  margin-top: 25px;
  text-wrap: balance;
}
@media (max-width: 1020px) {
  .catalog-body {
    grid-template-columns: 205px minmax(0, 1fr);
    gap: 20px;
  }
  .filter-column {
    padding-right: 18px;
  }
}
@media (max-width: 860px) {
  .catalog-body {
    display: block;
    padding-top: 25px;
  }
  .filter-column {
    display: none;
  }
  .open-filter,
  .applied .clear {
    display: inline-flex;
  }
  .project-search input {
    font-size: 16px;
  }
  .categories {
    gap: 18px;
  }
  .categories a {
    gap: 6px;
    font-size: 14px;
  }
}
@media (max-width: 700px) {
  .categories {
    justify-content: space-between;
    gap: 6px;
  }
  .categories a {
    flex-direction: column-reverse;
    gap: 3px;
    font-size: clamp(10px, 3.1vw, 13px);
    padding: 7px 0 10px;
    flex: 1;
    min-width: max-content;
  }
  .categories a span {
    font-size: 12px;
  }
  .results-tools {
    gap: 8px;
    margin-bottom: 16px;
  }
  .results-tools h2 {
    order: 3;
    width: 100%;
    font-size: 16px;
    margin-top: 6px;
  }
  .catalog-body {
    padding-block: 19px 37px;
  }
  .results-tools .open-filter {
    font-size: 12px;
    padding-inline: 10px;
    gap: 6px;
  }
  .sort-control {
    font-size: 12px;
    padding-inline: 8px;
    gap: 5px;
  }
  .sort-control select {
    padding-inline: 0;
  }
  .card-list {
    grid-template-columns: 1fr;
  }
  .page-links {
    gap: 14px;
  }
  .page-links button {
    padding-inline: 10px;
  }
}
@media (max-width: 460px) {
  .sort-control > span {
    display: none;
  }
  .open-filter,
  .sort-control {
    justify-content: center;
    flex: 1 1 auto;
  }
}
@media (max-width: 370px) {
  .open-filter > span {
    display: none;
  }
  .sort-control {
    padding-inline: 4px;
  }
}
</style>
