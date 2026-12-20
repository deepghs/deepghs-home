import type { CatalogItem } from '#shared/types/catalog'

// Editorial connections are explicit. Shared tasks are a fallback for uncurated repositories.
export function projectGuide(current: CatalogItem, catalog: CatalogItem[]) {
  const p = projectLinks
  const workflows = [
    { paths: [p.face, p.detection, p.annotated, p.imgutils], demo: p.detection, scene: 'sky' },
    { paths: [p.wd14, p.tagging, p.waifuc], demo: p.tagging, scene: 'station' },
    { paths: [p.ccip, p.compare, p.index, p.imgutils], demo: p.compare, scene: 'portraits' }
  ] as const
  const workflow = workflows.find(group => group.paths.some(path => path === current.path))
  const demo = workflow && current.kind !== 'spaces' ? catalog.find(row => row.path === workflow.demo) : undefined
  const related = catalog.filter(other => other.path !== current.path).map((other) => {
    const order = workflow?.paths.findIndex(path => path === other.path) ?? -1
    const shared = other.tasks.filter(task => current.tasks.includes(task)).length
    const matching = shared ? shared * 5 + Number(other.kind !== current.kind) : 0
    const score = order >= 0 ? 200 - order : other.slug === current.slug ? 100 : matching
    return { other, score }
  }).filter(entry => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, 3).map(entry => entry.other)

  const tips: Record<string, string> = {
    [p.face]: 'Open the detection demo, choose face detection and try an illustration. Adjust the confidence threshold to compare the boxes.',
    [p.detection]: 'Select the type of object to find, then load an image. Compare the boxes as you change the confidence threshold.',
    [p.annotated]: 'Inspect the example annotations first. Match the bounding box format to the training code you plan to use.',
    [p.tagging]: 'Open the Space and choose an illustration. Compare the suggested tags at two confidence thresholds.',
    [p.wd14]: 'Try the tagging demo with an illustration, then compare the model variants and their embeddings in the repository.',
    [p.index]: 'Look up one character in the metadata and compare the associated features with those for a second character.',
    [p.ccip]: 'Use the comparison demo to test two images of a character. Compare their difference score with a pair of different characters.',
    [p.compare]: 'Choose two character images in the Space and compare their similarity. Try varying the pose or the drawing style.',
    [p.imgutils]: 'The Python package is dghs-imgutils. Follow the installation steps in the repository, then try the face detector on a local illustration.',
    [p.waifuc]: 'Start with a small image collection. Try cropping and filtering near-duplicates before exporting the dataset.'
  }
  const fallback = {
    models: 'Open the model card to check the input format and available weights. Choose a compatible model file and follow the repository’s usage notes.',
    datasets: 'Open the dataset card to review the files, data format and terms of use before downloading a sample.',
    spaces: 'Open this Space on Hugging Face and follow its input instructions. A sleeping Space may take a few moments to start.',
    tools: 'Read the installation section in the GitHub repository and try the first example in a clean Python environment.'
  }
  return { related, workflow, demo, tip: tips[current.path] ?? fallback[current.kind] }
}
