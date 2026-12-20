<template>
  <div>
    <SitePageHeader eyebrow="Community" title="Members" :description="description">
      <template #aside>
        <DAvatarGroup :avatars="avatars" />
      </template>
    </SitePageHeader>

    <div id="members" class="site-shell site-section directory">
      <div class="filters" role="search" aria-label="Member directory">
        <label class="search-field">
          <UIcon name="i-lucide-search" class="size-5 shrink-0" />
          <input
            ref="search"
            v-model="query"
            type="search"
            class="w-full min-w-0"
            aria-label="Search members"
            placeholder="Name or username"
            autocomplete="off"
            maxlength="160"
            @keydown.esc="query = ''"
          >
        </label>
        <label class="group-field">
          <select v-model="group" aria-label="Filter by group">
            <option value="">All groups</option>
            <option v-for="item in groups" :key="item.title" :value="item.title">
              {{ item.filterLabel || item.title }}
            </option>
          </select>
          <UIcon name="i-lucide-chevron-down" class="pointer-events-none absolute right-4 size-4" />
        </label>
        <p role="status" class="result-count">
          {{ count }} {{ count === 1 ? 'member' : 'members' }}
        </p>
      </div>

      <section v-for="item in results" :key="item.title" class="group" :aria-label="item.title">
        <h2>
          {{ item.title }} <span>{{ item.members.length }}</span>
        </h2>
        <div class="member-grid">
          <DMemberCard
            v-for="member in item.members"
            :key="member.username"
            :member="member"
            @view="showProfile(member, $event)"
          />
        </div>
      </section>
      <div v-if="!count" class="py-16 text-center">
        <h2>No members found</h2>
        <p class="site-sub my-4">
          Try another name or check all groups.
        </p>
        <button type="button" class="site-action small" @click="reset">
          Clear filters
        </button>
      </div>
    </div>

    <UModal
      v-if="selected"
      v-model:open="open"
      :title="selected.name"
      :description="['@' + selected.username, selected.role, selected.location].filter(Boolean).join(' · ')"
      :content="{ onCloseAutoFocus: restoreFocus }"
      :ui="{
        overlay: 'z-50',
        content: 'z-50 max-w-xl rounded-2xl wrap-anywhere bg-(--site-paper)',
        header: 'bg-(--site-wash) py-5',
        wrapper: 'min-w-0 pe-10',
        title: 'text-xl font-bold tracking-tight text-(--site-ink)',
        description: 'text-(--site-muted)',
        close: 'size-10 justify-center',
        body: 'min-h-0 overscroll-contain'
      }"
    >
      <template #body>
        <div v-if="selected.detail" class="profile">
          <blockquote v-if="selected.detail.sign">
            {{ selected.detail.sign }}
          </blockquote>
          <p v-if="selected.detail.bio">
            {{ selected.detail.bio }}
          </p>
          <section v-if="selected.detail.expertise?.length">
            <h3>Expertise</h3>
            <ul class="flex flex-wrap gap-2">
              <li v-for="topic in selected.detail.expertise" :key="topic">
                {{ topic }}
              </li>
            </ul>
          </section>
          <section v-if="contacts.length">
            <h3>Social links</h3>
            <div class="flex flex-wrap gap-2">
              <template v-for="contact in contacts" :key="contact.value">
                <a
                  v-if="contact.href"
                  :href="contact.href"
                  target="_blank"
                  rel="noopener"
                  class="site-action small secondary"
                >
                  <UIcon :name="contact.icon" />
                  {{ contact.label }}
                  <UIcon name="i-lucide-arrow-up-right" />
                </a>
                <span v-else class="flex flex-wrap items-center gap-2 text-sm">
                  <UIcon :name="contact.icon" />
                  {{ contact.label }}
                  <strong class="select-all">{{ contact.value }}</strong>
                </span>
              </template>
            </div>
          </section>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import core from '~/json/members/core.json'
import partners from '~/json/members/partner.json'
import members from '~/json/members/normal.json'
import { description } from '~/json/members/text.json'
import { getCommonSocialIcon } from '~/types/common'
import type { Member } from '~/types/members'

useSeoMeta({ title: 'Members', description, ogTitle: 'Members · DeepGHS', ogDescription: description })

const groups = [
  { title: 'Founder', members: core.filter(member => member.type === 'founder') },
  { title: 'Core team', members: core.filter(member => member.type === 'core') },
  { title: 'Partners', members: partners },
  {
    title: 'Community members',
    filterLabel: 'Community',
    members: [...members].sort((a, b) => b.num_papers - a.num_papers || b.num_followers - a.num_followers)
  }
].map(item => ({
  ...item,
  members: item.members.map((member: Member) => member.avatar?.startsWith('/')
    ? { ...member, avatar: 'https://huggingface.co' + member.avatar }
    : member)
}))

const avatars = groups.flatMap(item => item.members.map(member => ({ name: member.name, src: member.avatar })))
const search = useTemplateRef('search')
const query = ref('')
const group = ref('')
const results = computed(() => {
  const term = query.value.trim().replace(/^@/, '').toLowerCase()
  return groups.filter(item => !group.value || group.value === item.title)
    .map(item => ({
      ...item,
      members: item.members.filter(member =>
        member.name.toLowerCase().includes(term) || member.username.toLowerCase().includes(term))
    }))
    .filter(item => item.members.length)
})
const count = computed(() => results.value.reduce((total, item) => total + item.members.length, 0))

function reset() {
  group.value = ''
  query.value = ''
  search.value?.focus()
}

const selected = shallowRef<Member>()
const open = ref(false)
let trigger: HTMLElement | null = null

const socialIcons: Record<string, string> = {
  ...getCommonSocialIcon,
  Github: 'i-simple-icons-github',
  Discord: 'i-simple-icons-discord'
}
const contacts = computed(() => (selected.value?.detail?.social ?? []).map(({ platform, url, icon }) => {
  // Some profiles list a Discord handle or an unqualified Hugging Face link.
  const href = url.startsWith('hf.co/') ? 'https://' + url : url
  return {
    label: platform === 'Github' ? 'GitHub' : platform,
    icon: socialIcons[platform] || icon || 'i-lucide-link',
    value: url.replace(/^discord:/, ''),
    href: href.startsWith('https://') ? href : undefined
  }
}))

function showProfile(member: Member, event: MouseEvent) {
  trigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  selected.value = member
  open.value = true
}

function restoreFocus(event: Event) {
  event.preventDefault()
  trigger?.focus({ preventScroll: true })
}
</script>

<style scoped>
.directory {
  padding-top: 32px;
}
.filters,
.search-field,
.group-field {
  display: flex;
  align-items: center;
  gap: 12px;
}
.filters {
  flex-wrap: wrap;
}
.search-field,
.group-field {
  position: relative;
  height: 46px;
  color: var(--site-muted);
  border-radius: 11px;
  border: 1px solid var(--site-line);
  background: var(--site-paper);
}
.search-field:focus-within,
.group-field:focus-within {
  outline: 2px solid var(--site-dim);
  outline-offset: 1px;
}
.search-field {
  flex: 1;
  min-width: 0;
  max-width: 440px;
  padding: 0 14px;
}
.search-field input,
.group-field select {
  height: 100%;
  color: var(--site-ink);
  outline: none;
}
.search-field input:focus-visible,
.group-field select:focus-visible {
  outline: none;
}
.search-field input::placeholder {
  color: var(--site-muted);
}
.group-field select {
  width: 100%;
  padding: 0 42px 0 15px;
  font-size: 14px;
  font-weight: 600;
  appearance: none;
  cursor: pointer;
  border-radius: inherit;
  background: var(--site-paper);
}
.result-count {
  margin-left: auto;
  color: var(--site-muted);
  font-weight: 500;
  font-size: 14px;
}
.group {
  margin-top: 38px;
}
.group h2 {
  display: flex;
  align-items: center;
  gap: 11px;
  font-size: clamp(21px, 2vw, 26px);
  margin-bottom: 18px;
}
.group h2 span {
  padding: 4px 9px;
  font-size: 13px;
  letter-spacing: normal;
  font-weight: 600;
  color: var(--site-accent);
  background: var(--site-wash);
  border-radius: 8px;
}
.member-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
}
.profile {
  display: grid;
  gap: 20px;
  color: var(--site-muted);
  font-size: 14px;
  line-height: 1.7;
}
.profile h3 {
  margin-bottom: 9px;
  font-size: 16px;
  line-height: 1.4;
  letter-spacing: -0.025em;
  font-weight: 700;
  color: var(--site-ink);
}
.profile blockquote {
  border-left: 3px solid var(--site-pink);
  padding-left: 14px;
  color: var(--site-ink);
  font-weight: 600;
}
.profile li {
  max-width: 100%;
  border-radius: 8px;
  background: var(--site-sky);
  color: var(--site-accent);
  padding: 4px 10px;
  font-weight: 500;
  font-size: 13px;
}
.profile a {
  max-width: 100%;
}
@media (max-width: 680px) {
  .search-field {
    flex-basis: 100%;
    max-width: none;
  }
  .group-field {
    max-width: 100%;
  }
  .group-field select {
    padding: 0 36px 0 12px;
    font-size: 13px;
  }
  .result-count {
    font-size: 12px;
  }
  .directory {
    padding-top: 24px;
  }
  .group {
    margin-top: 28px;
  }
  .member-grid {
    gap: 12px;
  }
}
</style>
