<template>
  <button
    type="button"
    class="site-action secondary small project-copy"
    :class="{ compact }"
    :title="copied ? 'Copied' : 'Copy link'"
    :aria-label="copied ? 'Copied' : 'Copy link'"
    @click="copyLink"
  >
    <UIcon :name="copied ? 'i-lucide-check' : 'i-lucide-link-2'" />
    <span class="label" aria-live="polite">{{ copied ? 'Copied' : 'Copy link' }}</span>
  </button>
  <UModal v-model:open="manual" title="Copy link" description="Select this address to copy it manually.">
    <template #body>
      <input
        :value="url"
        readonly
        aria-label="Project link"
        class="w-full rounded-lg bg-muted p-3 text-sm"
        @focus="selectLink"
        @click="selectLink"
      >
    </template>
  </UModal>
</template>

<script setup lang="ts">
const { clean = false, compact = false } = defineProps<{ clean?: boolean, compact?: boolean }>()
const { copy, copied } = useClipboard()
const url = ref('')
const manual = ref(false)

function selectLink(event: Event) {
  if (event.target instanceof HTMLInputElement) event.target.select()
}

async function copyLink() {
  const target = new URL(window.location.href)
  if (clean) target.search = ''
  target.hash = ''
  url.value = target.href
  manual.value = !await copy(url.value)
}
</script>

<style scoped>
.project-copy {
  flex-shrink: 0;
}
.project-copy .label {
  width: auto;
  height: auto;
}
@media (max-width: 640px) {
  .project-copy.compact {
    width: 40px;
    padding-inline: 0;
  }
  .compact .label {
    display: none;
  }
}
</style>
