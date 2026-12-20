import type { CatalogItem, CatalogKind } from '#shared/types/catalog'

export const projectKinds: CatalogKind[] = ['models', 'datasets', 'spaces', 'tools']
export const projectMeta = {
  models: { name: 'Models', label: 'Model', icon: 'i-lucide-box', caption: 'Pretrained models for image and audio analysis' },
  datasets: { name: 'Datasets', label: 'Dataset', icon: 'i-lucide-database', caption: 'Collections for training and evaluation' },
  spaces: { name: 'Spaces', label: 'Space', icon: 'i-lucide-panels-top-left', caption: 'Interactive demos on Hugging Face' },
  tools: { name: 'Tools', label: 'Tool', icon: 'i-lucide-wrench', caption: 'Python libraries and command-line tools' }
}
export const projectLinks = {
  face: '/projects/models/anime_face_detection',
  detection: '/projects/spaces/anime_object_detection',
  annotated: '/projects/datasets/anime_face_detection',
  wd14: '/projects/models/wd14_tagger_with_embeddings',
  tagging: '/projects/spaces/wd14_tagging_online',
  index: '/projects/datasets/character_index',
  ccip: '/projects/models/ccip',
  compare: '/projects/spaces/ccip',
  imgutils: '/projects/tools/imgutils',
  waifuc: '/projects/tools/waifuc'
}
export const featuredProjectPaths = [projectLinks.face, projectLinks.tagging, projectLinks.index, projectLinks.imgutils]

export const catalogDate = (kind: CatalogKind) => kind === 'tools' ? 'Dec 19, 2026' : 'Nov 2025'

export const searchCatalog = (items: CatalogItem[], term: string) => {
  const normal = (str: string) => str.toLowerCase().replace(/[_-]+/g, ' ')
  const words = normal(term).replace(/^deepghs\//, '').split(/\s+/).filter(Boolean)
  if (!words.length) return items
  return items.map((item) => {
    const fields = [
      item.title, item.repoId, ...item.libraries, ...item.tasks, ...item.tags,
      ...item.modalities, item.kind, item.bio, item.description
    ].map(normal)
    const weight = words.map(word => Math.max(...fields.map((f, i) => {
      if (!f.includes(word)) return 0
      return (f === word ? 8 : f.startsWith(word) ? 4 : 1) * (i < 2 ? 5 : i < fields.length - 2 ? 3 : 1)
    })))
    return { item, score: weight.every(Boolean) ? weight.reduce((a, b) => a + b, 0) : 0 }
  }).filter(match => match.score > 0).sort((a, b) => b.score - a.score).map(match => match.item)
}
