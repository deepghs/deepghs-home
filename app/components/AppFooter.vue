<template>
  <footer class="site-footer">
    <div class="site-shell">
      <nav class="footer-nav" aria-label="Footer">
        <NuxtLink to="/" class="footer-mark" aria-label="DeepGHS home" :prefetch="false">
          <AppLogo class="h-auto w-33" />
        </NuxtLink>
        <div class="footer-links">
          <NuxtLink to="/projects" :prefetch="false">Projects</NuxtLink>
          <NuxtLink to="/blog" :prefetch="false">Blog</NuxtLink>
          <NuxtLink to="/members" :prefetch="false">Members</NuxtLink>
          <NuxtLink to="/collaborators" :prefetch="false">Collaborators</NuxtLink>
          <NuxtLink to="/about" :prefetch="false">About</NuxtLink>
        </div>
        <div class="footer-links">
          <a v-for="link in social" :key="link.name" :href="link.url" target="_blank" rel="noopener">
            {{ link.name }} <UIcon name="i-lucide-arrow-up-right" class="size-3.5" />
          </a>
        </div>
      </nav>
      <div class="footer-meta">
        <p>© {{ new Date().getUTCFullYear() }} DeepGHS</p>
        <a :href="'mailto:' + community.email">Contact the team</a>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import community from '~/json/community.json'

const social = [
  { name: 'GitHub', url: 'https://github.com/deepghs' },
  { name: 'Hugging Face', url: 'https://huggingface.co/deepghs' },
  { name: 'Discord', url: community.discord },
  { name: 'X', url: 'https://x.com/DeepGHS' }
]
</script>

<style scoped>
.site-footer {
  padding: 39px 0 33px;
  color: var(--site-muted);
  font-size: 14px;
  font-weight: 500;
  border-top: 1px solid var(--site-line);
}
.footer-nav,
.footer-links {
  display: flex;
  align-items: center;
  gap: clamp(14px, 1.6vw, 24px);
}
.footer-links a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 39px;
}
.footer-mark {
  margin-right: auto;
}
.footer-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 27px;
  padding-top: 19px;
  border-top: 1px solid var(--site-line);
  font-size: 12px;
}
.site-footer a:hover {
  color: var(--site-accent);
  text-decoration: underline;
  text-underline-offset: 4px;
}
@media (max-width: 1024px) {
  .footer-nav {
    flex-wrap: wrap;
  }
  .footer-mark {
    width: 100%;
  }
}
@media (max-width: 800px) {
  .site-footer {
    padding-block: 30px 24px;
  }
  .footer-nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 16px;
  }
  .footer-mark {
    grid-column: 1 / -1;
    width: fit-content;
  }
  .footer-links {
    flex-direction: column;
    gap: 0;
    align-items: flex-start;
  }
  .footer-meta {
    margin-top: 16px;
  }
}
@media (max-width: 360px) {
  .footer-links a {
    font-size: 13px;
  }
}
</style>
