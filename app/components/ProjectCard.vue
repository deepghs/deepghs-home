<template>
  <article class="project-item">
    <div class="item-top">
      <span class="kind-icon" :class="item.kind"><UIcon :name="projectMeta[item.kind].icon" /></span>
      {{ projectMeta[item.kind].label }}
      <span class="metric" :title="'Snapshot · ' + catalogDate(item.kind)">
        <span v-if="item.downloads !== null" :aria-label="item.downloads + ' downloads'">
          <UIcon name="i-lucide-download" />{{ format.format(item.downloads) }}
        </span>
        <span v-if="item.stars !== null" :aria-label="item.stars + ' stars'"><UIcon name="i-lucide-star" />{{ format.format(item.stars) }}</span>
        <span v-if="item.likes !== null" :aria-label="item.likes + ' likes'"><UIcon name="i-lucide-heart" />{{ format.format(item.likes) }}</span>
      </span>
    </div>
    <h3>
      <NuxtLink :to="{ path: item.path, query: origin }" :prefetch="false">
        {{ item.title }}<UIcon name="i-lucide-arrow-right" />
      </NuxtLink>
    </h3>
    <p>{{ item.bio }}</p>
    <div class="item-tags">
      <span v-for="tag in labels" :key="tag">{{ tag }}</span>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { CatalogItem } from '#shared/types/catalog'

const { item, origin, hint } = defineProps<{ item: CatalogItem, origin?: Record<string, string | string[]>, hint?: string }>()
const format = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
const labels = computed(() => {
  const library = item.libraries.find(s => s.toLowerCase() === hint?.toLowerCase())
  return Array.from(new Set([item.tasks[0], library ?? item.libraries[0], item.modalities[0]].filter(Boolean))).slice(0, 2)
})
</script>

<style scoped>
.project-item {
  position: relative;
  min-width: 0;
  border-radius: 16px;
  border: 1px solid var(--site-line);
  background: var(--site-paper);
  padding: 21px;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  overflow-wrap: anywhere;
  transition:
    box-shadow 0.2s,
    border-color 0.2s;
}
.project-item:hover,
.project-item:focus-within {
  border-color: var(--site-dim);
  box-shadow: var(--site-lift);
}
.item-top,
.kind-icon,
.metric,
.metric > span,
.item-tags {
  display: flex;
  align-items: center;
  gap: 8px;
}
.item-top {
  color: var(--site-muted);
  font-size: 12px;
  font-weight: 600;
  flex-wrap: wrap;
}
.kind-icon {
  height: 30px;
  width: 30px;
  border-radius: 9px;
  justify-content: center;
  font-size: 17px;
  color: #2f52b3;
  background: #e9efff;
}
.kind-icon.tools {
  background: #edeafa;
  color: #6552a6;
}
.kind-icon.spaces {
  background: #ffe8f4;
  color: #a64274;
}
.kind-icon.datasets {
  background: #d7faff;
  color: #156479;
}
.metric {
  margin-left: auto;
  gap: 14px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}
.metric > span {
  gap: 5px;
}
.metric > span > span {
  font-size: 15px;
}
.project-item h3 {
  font-size: 18px;
  letter-spacing: -0.03em;
  line-height: 1.36;
  margin: 15px 0 7px;
  text-wrap: pretty;
}
h3 a {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  align-items: baseline;
}
h3 a::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 16px;
}
h3 a span {
  flex: none;
  color: var(--site-dim);
  align-self: flex-start;
  margin-top: 4px;
}
.project-item:hover h3 {
  color: var(--site-accent);
}
p {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--site-muted);
  font-size: 14px;
  line-height: 1.62;
  margin-bottom: 18px;
}
.item-tags {
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
}
.item-tags span {
  font-size: 11px;
  padding: 4px 8px;
  font-weight: 600;
  color: var(--site-muted);
  background: var(--site-wash);
  border-radius: 6px;
}
@media (max-width: 540px) {
  .project-item {
    padding: 17px;
  }
  .metric {
    gap: 9px;
  }
  .item-top {
    font-size: 11px;
  }
}
</style>
