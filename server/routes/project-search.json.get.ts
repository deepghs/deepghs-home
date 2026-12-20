import { publicCatalog } from '#server/utils/catalog'
import type { ProjectSearchItem } from '#shared/types/catalog'

// Search stays small and loads only when the visitor opens the dialog.
const projects: ProjectSearchItem[] = publicCatalog.map(item => ({
  kind: item.kind,
  title: item.title,
  path: item.path,
  terms: [...new Set([...item.tasks, ...item.libraries, ...item.tags, ...item.modalities])].join(' ')
}))

export default defineEventHandler(() => projects)
