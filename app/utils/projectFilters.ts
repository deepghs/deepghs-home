import type { CatalogItem, CatalogKind } from '#shared/types/catalog'

export const filterGroups = [
  { key: 'task', field: 'tasks', name: 'Task' },
  { key: 'library', field: 'libraries', name: 'Library' },
  { key: 'modality', field: 'modalities', name: 'Modality' }
] as const

export type FilterKey = typeof filterGroups[number]['key']
export type SelectedFilters = Record<FilterKey, string[]>

export const normalizeFacet = (value: string) => value.toLowerCase().replace(/[-_\s]+/g, ' ').trim()

export function makeFacets(rows: CatalogItem[]) {
  return filterGroups.map(({ key, field, name }) => {
    const entries = new Map<string, { label: string, count: number }>()
    for (const row of rows) {
      // A library can appear under multiple spellings on the same project.
      const unique = new Map(row[field].map(value => [normalizeFacet(value), value]))
      for (const [id, label] of unique) {
        const entry = entries.get(id) ?? { label, count: 0 }
        entry.count++
        entries.set(id, entry)
      }
    }
    const options = Array.from(entries.values()).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'en'))
    return { key, name, options }
  }).filter(group => group.options.length)
}

export function selectedFilters(query: Record<string, unknown>, groups: ReturnType<typeof makeFacets>) {
  const selected: SelectedFilters = { task: [], library: [], modality: [] }
  for (const { key, options } of groups) {
    const values = [query[key]].flat().filter((value): value is string => typeof value === 'string')
    const chosen = new Set(values.map(normalizeFacet))
    selected[key] = options.filter(option => chosen.has(normalizeFacet(option.label))).map(option => option.label)
  }
  return selected
}

export function matchesFacets(item: CatalogItem, filters: SelectedFilters) {
  return filterGroups.every(({ key, field }) =>
    !filters[key].length || item[field].some(value => filters[key].some(choice => normalizeFacet(value) === normalizeFacet(choice)))
  )
}

export function sortChoices(kind?: CatalogKind) {
  const choices = [{ id: 'relevance', label: 'Relevance' }]
  if (kind === 'models' || kind === 'datasets') choices.push({ id: 'downloads', label: 'Downloads' })
  if (kind === 'tools') choices.push({ id: 'stars', label: 'Stars' })
  else if (kind) choices.push({ id: 'likes', label: 'Likes' })
  choices.push({ id: 'name', label: 'Name A–Z' })
  return choices
}

export function sortCatalog(rows: CatalogItem[], sort: string) {
  if (sort === 'name') return rows.toSorted((a, b) => a.title.localeCompare(b.title, 'en'))
  if (sort === 'likes' || sort === 'downloads' || sort === 'stars') {
    const secondary = sort === 'downloads' ? 'likes' : 'downloads'
    return rows.toSorted((a, b) =>
      (b[sort] ?? -1) - (a[sort] ?? -1) || (b[secondary] ?? -1) - (a[secondary] ?? -1)
    )
  }
  return rows
}

// Keep only the listing state when carrying a search through a project detail page.
export function listingQuery(query: Record<string, unknown>) {
  const params: Record<string, string | string[]> = {}
  for (const key of ['q', 'task', 'library', 'modality', 'sort', 'page']) {
    const value = query[key]
    if (typeof value === 'string' && value) params[key] = key === 'q' ? value.slice(0, 160) : value
    if (Array.isArray(value) && filterGroups.some(group => group.key === key)) {
      const selected = value.filter((v): v is string => typeof v === 'string' && !!v)
      if (selected.length) params[key] = [...new Set(selected)]
    }
  }
  return params
}
