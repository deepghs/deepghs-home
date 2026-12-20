<template>
  <component
    :is="member.detail ? 'button' : 'div'"
    :type="member.detail ? 'button' : undefined"
    class="member-card"
    :class="{ founder: member.type === 'founder' }"
    :aria-label="member.detail ? `Details for ${member.name}` : undefined"
    :aria-haspopup="member.detail ? 'dialog' : undefined"
    @click="member.detail && emit('view', $event)"
  >
    <UAvatar
      :src="member.avatar || undefined"
      :alt="member.name"
      size="3xl"
      color="primary"
      class="avatar"
      loading="lazy"
      decoding="async"
    />
    <span class="identity">
      <strong dir="auto">{{ member.name }}</strong>
      <span v-if="member.role" class="role">{{ member.role }}</span>
      <span v-if="member.location" class="location">
        <UIcon name="i-lucide-map-pin" class="shrink-0" /> {{ member.location }}
      </span>
    </span>
    <span v-if="member.type === 'founder' && member.detail?.bio" class="introduction">
      {{ member.detail.bio }}
    </span>
    <UIcon v-if="member.detail" name="i-lucide-chevron-right" class="arrow" />
  </component>
</template>

<script setup lang="ts">
import type { Member } from '~/types/members'

defineProps<{ member: Member }>()
const emit = defineEmits<{ view: [event: MouseEvent] }>()
</script>

<style scoped>
.member-card {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
  padding: 19px 16px;
  text-align: left;
  background: var(--site-paper);
  border: 1px solid var(--site-line);
  border-radius: 16px;
  color: var(--site-ink);
  box-shadow: 0 4px 12px #16265205;
  transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s;
}
button.member-card:is(:hover, :focus-visible) {
  border-color: var(--site-dim);
  box-shadow: var(--site-lift);
  transform: translateY(-2px);
}
.avatar {
  font-size: 18px;
  box-shadow: 0 0 0 1px var(--site-line);
}
.identity {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  line-height: 1.4;
}
.identity strong {
  font-size: 16px;
  letter-spacing: -0.03em;
}
.role,
.location {
  display: block;
  color: var(--site-muted);
  font-size: 13px;
  margin-top: 3px;
}
.location {
  display: flex;
  align-items: center;
  gap: 4px;
}
.arrow {
  flex: none;
  color: var(--site-soft);
}
.member-card:is(:hover, :focus-visible) .arrow {
  color: var(--site-accent);
}
.founder {
  grid-column: 1 / -1;
  background: linear-gradient(110deg, var(--site-sky), var(--site-wash));
}
.founder .role {
  color: var(--site-accent);
  font-weight: 600;
}
.introduction {
  display: none;
}
@media (min-width: 800px) {
  .founder {
    gap: 20px;
    padding: 26px 28px;
  }
  .founder .avatar {
    width: 76px;
    height: 76px;
    box-shadow: 0 0 0 4px var(--site-paper), 0 4px 18px #2f52b31a;
  }
  .founder .identity {
    flex: 0 0 clamp(140px, 16vw, 220px);
  }
  .founder strong {
    font-size: 20px;
  }
  .introduction {
    display: block;
    flex: 1;
    padding-left: clamp(18px, 2.5vw, 36px);
    border-left: 1px solid var(--site-line);
    font-size: 14px;
    color: var(--site-muted);
    line-height: 1.7;
    text-wrap: pretty;
  }
}
</style>
