<template>
  <article class="organization">
    <h3>
      <AppLogo v-if="collaborator.name === 'DeepGHS' && !collaborator.logoUrl" class="wordmark" />
      <template v-else>
        <AppLogo v-if="collaborator.name === 'DeepGHS'" aria-hidden="true" class="size-12 shrink-0 object-cover object-left" />
        <UAvatar
          v-else
          :src="collaborator.logoUrl"
          :alt="collaborator.name"
          class="shrink-0"
          color="primary"
          size="3xl"
          decoding="async"
        />
        {{ collaborator.name }}
      </template>
    </h3>
    <p v-if="collaborator.description" class="site-sub">
      {{ collaborator.description }}
    </p>
    <div v-if="collaborator.tags?.length" class="topics">
      <h4>Collaboration areas</h4>
      <ul>
        <li v-for="tag in collaborator.tags" :key="tag">
          {{ tag }}
        </li>
      </ul>
    </div>
    <div v-if="collaborator.social?.length" class="networks">
      <a
        v-for="link in collaborator.social"
        :key="link.url"
        :href="link.url"
        class="site-link"
        target="_blank"
        rel="noopener"
      >
        <UIcon :name="link.platform === 'Github' ? 'i-simple-icons-github' : link.icon || getCommonSocialIcon[link.platform] || 'i-lucide-link'" />
        {{ link.platform === 'Github' ? 'GitHub' : link.platform }}
        <UIcon name="i-lucide-arrow-up-right" />
      </a>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Collaborator } from '~/types/collaborators'
import { getCommonSocialIcon } from '~/types/common'

defineProps<{ collaborator: Collaborator }>()
</script>

<style scoped>
.organization {
  padding: clamp(20px, 2.5vw, 36px);
  border: 1px solid var(--site-line);
  border-radius: 18px;
  background: var(--site-paper);
  overflow-wrap: anywhere;
  box-shadow: 0 5px 14px #16265206;
}
.organization + .organization {
  margin-top: 20px;
}
.organization h3 {
  display: flex;
  gap: 15px;
  align-items: center;
  letter-spacing: -0.04em;
  font-size: 22px;
}
.wordmark {
  display: block;
  width: min(100%, 185px);
  margin: 10px auto;
  height: auto;
}
.organization p {
  font-size: 15px;
  margin-top: 18px;
}
.topics {
  margin-top: 24px;
}
.topics h4 {
  margin-bottom: 12px;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-size: 15px;
}
.topics ul,
.networks {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.topics li {
  max-width: 100%;
  border-radius: 8px;
  background: var(--site-sky);
  color: var(--site-accent);
  padding: 5px 10px;
  font-weight: 500;
  font-size: 13px;
}
.networks {
  margin-top: 24px;
  padding-top: 14px;
  border-top: 1px solid var(--site-line);
  gap: 20px;
}
</style>
