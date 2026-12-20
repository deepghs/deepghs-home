<template>
  <UCard class="select-none">
    <div class="flex items-center gap-3">
      <div>
        <UAvatar
          :src="avatar"
          :alt="member.name"
          size="3xl"
          class="max-[400px]:size-12"
          loading="lazy"
        />
      </div>
      <div class="min-w-0 flex-1 wrap-anywhere">
        <!-- member name -->
        <div>
          <span dir="auto" class="text-lg font-bold">
            {{ member.name }}
          </span>
        </div>
        <!-- member role -->
        <div>
          <span class="text-sm text-primary">
            {{ member.role }}
          </span>
        </div>
        <!-- member location with icon -->
        <div v-if="member.location" class="flex items-center">
          <UIcon name="mdi:location-on-outline" class="shrink-0" />
          <div class="ml-1">
            <span class="text-sm text-muted">
              {{ member.location }}
            </span>
          </div>
        </div>
        <!-- <div v-if="member.num_papers || member.num_followers">
          <span class="text-sm text-gray-500">
            <span v-if="member.num_papers">{{ member.num_papers }} papers</span>,
            <span v-if="member.num_followers">{{ member.num_followers }} followers</span>
          </span>
        </div> -->
      </div>
      <!-- extra actions -->
      <div v-if="member.detail">
        <UModal
          :title="member.name"
          :description="member.role ?? undefined"
          :ui="{
            overlay: 'z-50',
            content: 'z-50 wrap-anywhere',
            wrapper: 'pe-10',
            close: 'size-10 justify-center',
            body: 'min-h-0 overscroll-contain'
          }"
        >
          <UButton
            class="rounded-full"
            label="Detail"
            :aria-label="`Details for ${member.name}`"
            color="neutral"
            variant="subtle"
          />
          <template #body>
            <div class="space-y-4">
              <div v-if="member.detail.sign">
                <span class="text-sm font-bold">
                  "{{ member.detail.sign }}"
                </span>
              </div>
              <div v-if="member.detail.bio">
                <p class="text-sm leading-relaxed text-toned">
                  {{ member.detail.bio }}
                </p>
              </div>
              <div v-if="member.detail.expertise?.length">
                <span class="text-sm font-bold">
                  Expertise
                </span>
                <div class="flex flex-wrap gap-2 mt-2">
                  <UBadge
                    v-for="(item, index) in member.detail.expertise"
                    :key="'exp-' + index"
                    color="primary"
                    variant="subtle"
                    class="max-w-full rounded-full whitespace-normal"
                  >
                    {{ item }}
                  </UBadge>
                </div>
              </div>
              <div v-if="member.detail.social?.length">
                <span class="text-sm font-bold">
                  Social Links
                </span>
                <div class="flex flex-wrap gap-2">
                  <UButton
                    v-for="social in member.detail.social"
                    :key="social.platform"
                    class="max-w-full whitespace-normal text-left"
                    target="_blank"
                    :to="social.url"
                    :icon="getSocialIcon(social)"
                    color="primary"
                    variant="ghost"
                  >
                    {{ social.platform }}
                  </UButton>
                </div>
              </div>
            </div>
          </template>
        </UModal>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type { Member } from '@/types/members'
import { getCommonSocialIcon, type SocialLink } from '~/types/common'

const { member } = defineProps({
  member: {
    type: Object as () => Member,
    required: true
  }
})

function getSocialIcon(social: SocialLink) {
  if (social.icon) return social.icon
  const iconName = social.platform
  if (!iconName) return getCommonSocialIcon['default']
  const icon = getCommonSocialIcon[iconName]
  return icon || getCommonSocialIcon['default']
}

const avatar = computed(() => {
  const avatar = member.avatar
  if (!avatar) {
    return ''
  }

  if (avatar.startsWith('/')) {
    return `https://huggingface.co${avatar}`
  }

  return avatar
})
</script>
