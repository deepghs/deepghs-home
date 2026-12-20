export type CatalogKind = 'models' | 'datasets' | 'spaces' | 'tools'

export interface CatalogItem {
  kind: CatalogKind
  slug: string
  title: string
  repoId: string
  url: string
  bio: string
  description: string
  tags: string[]
  tasks: string[]
  libraries: string[]
  modalities: string[]
  likes: number | null
  downloads: number | null
  stars: number | null
  license: string | null
  path: string
}

export type ProjectSearchItem = Pick<CatalogItem, 'kind' | 'title' | 'path'> & { terms: string }
