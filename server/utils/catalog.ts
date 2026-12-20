import models from '../../app/json/works/models.json'
import datasets from '../../app/json/works/datasets.json'
import spaces from '../../app/json/works/spaces.json'
import tools from '../../app/json/works/tools.json'
import licenses from '../../app/json/works/licenses.json'
import type { CatalogItem, CatalogKind } from '../../shared/types/catalog'

const sources = { models, datasets, spaces, tools }
const roots = {
  models: 'https://huggingface.co',
  datasets: 'https://huggingface.co/datasets',
  spaces: 'https://huggingface.co/spaces',
  tools: 'https://github.com'
}

const names = new Map([
  'AI', 'CCIP', 'CDC', 'CLIP', 'CSIP', 'DeepDanbooru', 'DINOv2', 'EN', 'FT',
  'ID', 'JP', 'KR', 'LPIPS', 'ML', 'NSFW', 'ONNX', 'PaddleOCR', 'PixAI',
  'SFW', 'SigLIP', 'WD14', 'WebP', 'YOLO', 'YOLOS', 'ZH'
].map(name => [name.toLowerCase(), name]))

function readableTitle(slug: string) {
  return slug.split(/[-_]+/).map(word => names.get(word.toLowerCase())
    ?? (/^v\d/i.test(word) ? word : word.charAt(0).toUpperCase() + word.slice(1))
  ).join(' ')
}

// Project details and search share a snapshot that excludes editorial notes.
const byPath = new Map<string, CatalogItem>()
const licenseLabels: Record<string, string> = licenses.byPath
for (const kind of Object.keys(sources) as CatalogKind[]) {
  for (const row of sources[kind]) {
    if (row.repo_type + 's' !== kind || !/^deepghs\/[\w][\w.-]*$/.test(row.repo_id)) {
      throw new Error('Invalid project in ' + kind)
    }
    const slug = row.repo_id.slice('deepghs/'.length)
    const url = roots[kind] + '/' + row.repo_id
    const path = '/projects/' + kind + '/' + slug
    if (byPath.has(path)) throw new Error('Duplicate project path ' + path)
    if ('url' in row && row.url !== url) throw new Error('Unexpected repository URL for ' + path)

    byPath.set(path, {
      kind,
      slug,
      path,
      url,
      title: 'name' in row ? row.name : readableTitle(slug),
      repoId: row.repo_id,
      bio: row.bio,
      description: row.abstract,
      tags: row.keywords,
      tasks: row.task_types,
      libraries: row.libraries,
      modalities: row.modality,
      likes: 'likes' in row ? row.likes : null,
      downloads: 'downloads' in row ? row.downloads : null,
      stars: 'stars' in row ? row.stars : null,
      license: licenseLabels[path] ?? null
    })
  }
}

export const publicCatalog = Array.from(byPath.values())
