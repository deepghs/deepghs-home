<template>
  <div>
    <SitePageHeader eyebrow="Open-source community" title="About DeepGHS" :description="description">
      <template #actions>
        <NuxtLink class="site-action" to="/projects" :prefetch="false">
          View projects <UIcon name="i-lucide-arrow-right" />
        </NuxtLink>
        <NuxtLink class="site-action secondary" to="/members" :prefetch="false">
          Meet the team <UIcon name="i-lucide-users" />
        </NuxtLink>
      </template>
      <template #aside>
        <div class="studio">
          <img
            src="/images/community/studio.webp"
            alt="Illustration of three developers gathered around a laptop in a seaside studio"
            width="960"
            height="640"
            fetchpriority="high"
          >
          <SiteSparkles />
        </div>
      </template>
    </SitePageHeader>

    <div class="site-shell site-section about">
      <section>
        <h2>What we build</h2>
        <p class="site-sub">
          How do you find the same character across thousands of illustrations?
          Our models can detect faces, tag artwork and compare characters across images.
          Try them in your browser with
          <NuxtLink to="/projects/spaces" :prefetch="false">Spaces</NuxtLink>.
        </p>
        <p class="site-sub">
          For larger projects, we share
          <NuxtLink to="/projects/datasets" :prefetch="false">training datasets</NuxtLink>
          and Python libraries. Use
          <NuxtLink :to="projectLinks.waifuc" :prefetch="false">waifuc</NuxtLink>
          to prepare an image collection or
          <NuxtLink :to="projectLinks.imgutils" :prefetch="false">imgutils</NuxtLink>
          to group similar characters and filter your results.
        </p>
        <NuxtLink class="site-link" to="/blog/we-are-deepghs" :prefetch="false">
          Read our introduction <UIcon name="i-lucide-arrow-right" />
        </NuxtLink>
      </section>
      <section class="involve">
        <h2>Get involved</h2>
        <p class="site-sub">
          Share an idea, report an issue or show us what you’ve built. To join the team,
          send a project you’re proud of and tell us what you’d like to work on.
        </p>
        <a
          v-for="link in contacts"
          :key="link.label"
          :href="link.href"
          :target="link.href.startsWith('mailto:') ? undefined : '_blank'"
          rel="noopener"
          class="site-link"
        >
          <UIcon :name="link.icon" />{{ link.label }}<UIcon name="i-lucide-arrow-up-right" />
        </a>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import community from '~/json/community.json'

const description = 'DeepGHS (Deep Generative anime Hobbyist Syndicate) is a non-profit community of anime fans and developers building open-source tools for anime and illustration.'
const contacts = [
  { label: 'Explore GitHub', icon: 'i-simple-icons-github', href: 'https://github.com/deepghs' },
  { label: 'Join our Discord', icon: 'i-simple-icons-discord', href: community.discord },
  { label: 'Email us', icon: 'i-lucide-mail', href: 'mailto:' + community.email }
]
useSeoMeta({
  title: 'About',
  description,
  ogTitle: 'About DeepGHS',
  ogDescription: description,
  ogImage: 'https://deepghs.org/images/community/studio.webp'
})
</script>

<style scoped>
.studio {
  position: relative;
  isolation: isolate;
  max-width: 530px;
}
.studio img {
  aspect-ratio: 3 / 2;
  width: 100%;
  object-fit: cover;
  border-radius: 18px;
  box-shadow:
    0 0 0 4px #ffffffcf,
    var(--site-lift);
}
.studio::before {
  position: absolute;
  content: '';
  inset: 0 1% -1% 1%;
  transform: rotate(4deg);
  background: linear-gradient(30deg, var(--site-pink), var(--site-cyan));
  border-radius: 18px;
  z-index: -1;
}
.studio svg {
  position: absolute;
  top: -6%;
  right: -10%;
  width: 18%;
  height: auto;
  filter: drop-shadow(0 2px 0 white) drop-shadow(0 -2px 0 white);
}
.about {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(300px, 1fr);
  align-items: start;
  gap: 8%;
}
.about .site-sub {
  margin: 17px 0;
}
.site-sub a {
  color: var(--site-accent);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-color: var(--site-dim);
}
.site-sub a:hover {
  text-decoration-color: var(--site-accent);
}
.about .site-link {
  justify-content: flex-start;
  width: fit-content;
}
.involve {
  padding: clamp(22px, 3vw, 36px);
  background: linear-gradient(140deg, var(--site-sky), var(--site-wash));
  border-radius: 18px;
}
.involve h2 {
  font-size: 25px;
}
.involve .site-sub {
  font-size: 15px;
}
.involve .site-link {
  width: 100%;
  gap: 12px;
  min-height: 48px;
}
.involve .site-link + .site-link {
  border-top: 1px solid var(--site-line);
}
.involve .site-link span:last-child {
  margin-left: auto;
}
@media (max-width: 800px) {
  .about {
    grid-template-columns: minmax(0, 1fr);
    gap: 25px;
  }
  .studio {
    margin: 10px auto 4px;
  }
  .studio svg {
    right: -3.5%;
  }
}
</style>
