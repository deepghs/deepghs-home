<template>
  <div class="refine">
    <fieldset v-for="{ key, name, options } in groups" :key="key">
      <legend>{{ name }}</legend>
      <div v-if="options.length > 7" class="lookup">
        <UIcon name="i-lucide-search" />
        <input
          v-model="lookup[key]"
          :aria-label="'Find a ' + name.toLowerCase()"
          type="search"
          :placeholder="'Find a ' + name.toLowerCase()"
        >
      </div>
      <div class="choices">
        <label v-for="{ label, count } in visible[key]" :key="label">
          <input
            type="checkbox"
            :checked="active[key].includes(label)"
            :aria-label="label"
            @change="emit('toggle', key, label)"
          >
          <span>{{ label }}</span>
          <small>{{ count }}</small>
        </label>
        <p v-if="!visible[key]?.length" role="status">
          No matching options
        </p>
      </div>
    </fieldset>
  </div>
</template>

<script setup lang="ts">
import type { FilterKey, SelectedFilters } from '~/utils/projectFilters'

const { groups, active } = defineProps<{
  groups: ReturnType<typeof makeFacets>
  active: SelectedFilters
}>()
const emit = defineEmits<{ toggle: [key: FilterKey, value: string] }>()
const lookup = reactive({ task: '', library: '', modality: '' })
const visible = computed(() => Object.fromEntries(groups.map(({ key, options }) => {
  const term = normalizeFacet(lookup[key])
  return [key, options.filter(option => normalizeFacet(option.label).includes(term))]
})))

function clearSearch() {
  for (const { key } of groups) lookup[key] = ''
}

defineExpose({ clearSearch })
</script>

<style scoped>
.refine {
  color: var(--site-ink);
}
fieldset {
  min-width: 0;
  margin-bottom: 24px;
  overflow-wrap: anywhere;
}
legend {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 10px;
}
.lookup,
.choices label {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 13px;
  font-weight: 500;
}
.lookup {
  color: var(--site-muted);
  background: var(--site-wash);
  border: 1px solid var(--site-line);
  border-radius: 9px;
  padding: 8px 10px;
  margin-bottom: 8px;
}
.lookup input {
  min-width: 0;
  width: 100%;
  outline: none;
  color: var(--site-ink);
}
.lookup input::placeholder {
  color: var(--site-muted);
}
.lookup:focus-within {
  border-color: var(--site-dim);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--site-dim) 20%, transparent);
}
.lookup span {
  flex: none;
  font-size: 16px;
}
.choices {
  max-height: 240px;
  overflow-y: auto;
  scrollbar-width: thin;
}
.choices label {
  padding: 7px 6px 7px 4px;
  color: var(--site-muted);
  cursor: pointer;
}
.choices label:has(:checked),
.choices label:hover {
  color: var(--site-accent);
}
.choices label:has(:checked) {
  font-weight: 600;
}
.choices label input {
  accent-color: var(--site-accent);
  flex: none;
  width: 16px;
  height: 16px;
  cursor: pointer;
}
.choices small {
  flex: none;
  white-space: nowrap;
  margin-left: auto;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.choices p {
  padding: 7px;
  font-size: 13px;
  color: var(--site-muted);
}
@media (max-width: 860px) {
  .choices label {
    min-height: 44px;
    font-size: 14px;
  }
  .lookup input {
    font-size: 16px;
  }
}
</style>
