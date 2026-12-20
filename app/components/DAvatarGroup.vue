<template>
  <div class="portraits" aria-hidden="true">
    <UAvatar
      v-for="avatar in avatars.slice(0, max)"
      :key="avatar.name"
      :src="avatar.src || undefined"
      :alt="avatar.name"
      size="3xl"
      class="portrait"
      color="primary"
      decoding="async"
    />
    <span v-if="avatars.length > max" class="portrait remaining">
      +{{ avatars.length - max }}
    </span>
  </div>
</template>

<script setup lang="ts">
import type { Avatar } from '~/types/common'

const { max = 5 } = defineProps<{
  avatars: Avatar[]
  max?: number
}>()
</script>

<style scoped>
.portraits {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 4px;
  isolation: isolate;
}
.portrait {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--site-sky);
  box-shadow: 0 0 0 4px var(--site-paper), 0 8px 22px #21418625;
  width: clamp(42px, 5.2vw, 72px);
  height: clamp(42px, 5.2vw, 72px);
}
.portrait + .portrait {
  margin-left: -8px;
}
.portrait:nth-child(even) {
  transform: translateY(-9px);
}
.portrait:nth-child(odd) {
  transform: translateY(6px);
}
.remaining {
  color: var(--site-paper);
  background: var(--site-accent);
  font-size: clamp(12px, 1.45vw, 18px);
  font-weight: 700;
  letter-spacing: -0.04em;
}
</style>
