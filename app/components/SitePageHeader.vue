<template>
  <header class="page-head">
    <div class="site-shell">
      <div v-if="$slots.before" class="page-before">
        <slot name="before" />
      </div>
      <div class="page-intro" :class="{ 'has-aside': $slots.aside, 'has-tabs': $slots.bottom }">
        <div class="page-copy">
          <p v-if="eyebrow" class="site-kicker">
            <SiteSparkles />
            {{ eyebrow }}
          </p>
          <h1>
            {{ title }}
            <svg viewBox="0 0 200 12" fill="none" aria-hidden="true">
              <path d="M3 9Q86 0 197 6" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
            </svg>
          </h1>
          <p v-if="description" class="site-sub">
            {{ description }}
          </p>
          <div v-if="$slots.actions" class="page-actions">
            <slot name="actions" />
          </div>
        </div>
        <div v-if="$slots.aside" class="page-aside">
          <slot name="aside" />
        </div>
        <div v-else class="page-art" aria-hidden="true">
          <svg viewBox="0 0 324 150" fill="none">
            <ellipse cx="159" cy="82" rx="153" ry="39" transform="rotate(-14 159 82)" stroke="currentColor" stroke-opacity=".45" stroke-width="1.4" />
            <ellipse cx="159" cy="82" rx="123" ry="53" transform="rotate(15 159 82)" stroke="currentColor" stroke-width="1.5" stroke-opacity=".48" stroke-dasharray="2 7" stroke-linecap="round" />
            <path d="M268 12Q270 32 291 35Q270 37 268 58Q265 37 245 35Q265 32 268 12" fill="var(--site-pink)" stroke="white" stroke-width="1.8" />
            <path d="M56 83Q58 98 72 100Q58 102 56 117Q54 102 40 100Q54 98 56 83" fill="var(--site-cyan)" stroke="white" stroke-width="1.5" />
            <circle cx="243" cy="98" r="5" fill="currentColor" />
            <circle cx="78" cy="31" r="4" fill="var(--site-pink)" />
          </svg>
          <div class="page-mascot">
            <img src="~/assets/logo/deepghs.svg" alt="">
          </div>
        </div>
      </div>
      <slot name="bottom" />
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  description?: string
}>()
</script>

<style scoped>
.page-head {
  position: relative;
  isolation: isolate;
  background:
    radial-gradient(ellipse at 67% 130%, #ffaed433, transparent 46%),
    radial-gradient(circle at 93% 5%, #7fe9ff30, transparent 34%),
    linear-gradient(108deg, var(--site-paper), var(--site-sky));
  border-bottom: 1px solid var(--site-line);
}
.page-head::before {
  content: '';
  position: absolute;
  inset: 0 0 0 auto;
  width: min(25%, 360px);
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(var(--site-dim) 1.2px, transparent 1.2px);
  background-size: 15px 15px;
  mask-image: linear-gradient(110deg, transparent 15%, #000);
  opacity: 0.22;
}
.page-before {
  padding-top: 23px;
}
.page-intro {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(220px, 28%);
  align-items: center;
  gap: 5%;
  padding-block: clamp(39px, 4.2vw, 58px);
}
.page-intro.has-aside {
  grid-template-columns: minmax(0, 1fr) minmax(0, 36%);
}
.page-before + .page-intro {
  padding-top: 27px;
}
.page-intro.has-tabs {
  padding-bottom: 22px;
}
.page-copy {
  min-width: 0;
  overflow-wrap: anywhere;
}
.page-copy h1 {
  width: fit-content;
  max-width: 100%;
  position: relative;
  margin-top: 13px;
  padding-bottom: 8px;
  font-size: clamp(38px, 3.9vw, 56px);
  line-height: 1.12;
  letter-spacing: -0.054em;
}
.page-copy h1 svg {
  position: absolute;
  width: min(75%, 155px);
  left: 1px;
  bottom: -3px;
  color: var(--site-pink);
}
.page-copy .site-sub {
  font-size: clamp(15px, 1.2vw, 17px);
  max-width: 680px;
  margin-top: 14px;
  line-height: 1.65;
}
.page-actions {
  margin-top: 22px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.page-aside {
  min-width: 0;
}
.page-art {
  position: relative;
  width: min(100%, 310px);
  justify-self: center;
}
.page-art svg {
  width: 100%;
  color: var(--site-dim);
}
.page-mascot {
  position: absolute;
  inset: 13% auto auto 32%;
  height: 75%;
  aspect-ratio: 731 / 786;
  transform: rotate(-9deg);
  filter: drop-shadow(0 10px 18px #2f52b323);
}
.page-mascot img {
  height: 100%;
  width: 100%;
  object-fit: cover;
  object-position: left;
}
@media (max-width: 800px) {
  .page-intro,
  .page-intro.has-aside {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
    padding-block: 33px;
  }
  .page-art {
    display: none;
  }
  .page-intro.has-tabs {
    padding-bottom: 18px;
  }
  .page-head::before {
    width: 34%;
    opacity: 0.15;
  }
}
@media (max-width: 540px) {
  .page-copy h1 {
    font-size: clamp(31px, 9vw, 41px);
  }
  .site-kicker {
    font-size: 10px;
  }
  .page-before {
    padding-top: 14px;
  }
  .page-before + .page-intro {
    padding-top: 20px;
  }
  .page-actions {
    gap: 9px;
  }
}
@media (max-width: 420px) {
  .page-actions :deep(.site-action) {
    flex: 1 1 0;
    padding-inline: 6px;
    gap: 5px;
    font-size: 12px;
    min-height: 44px;
    text-align: center;
  }
  .page-actions :deep(.site-action span + span) {
    display: none;
  }
}
@media (max-width: 360px) {
  .page-actions :deep(.site-action) {
    padding-inline: 4px;
    gap: 4px;
  }
  .page-actions :deep(.site-action span) {
    width: 15px;
    height: 15px;
  }
}
</style>
