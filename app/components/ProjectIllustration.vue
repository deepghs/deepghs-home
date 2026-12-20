<template>
  <figure class="demo-stage" aria-hidden="true">
    <img
      :src="'/images/projects/' + images[scene] + '-640.webp'"
      alt=""
      width="640"
      height="427"
      loading="lazy"
    >
    <div v-if="scene === 'sky'" class="face-box">
      <span>face</span>
    </div>
    <div v-else-if="scene === 'station'" class="art-tags">
      <span v-for="tag in ['sunset', 'train', 'sky']" :key="tag"><i /> {{ tag }}</span>
    </div>
  </figure>
</template>

<script setup lang="ts">
const images = {
  sky: 'sky-lab',
  station: 'evening-station',
  portraits: 'portrait-index'
}
defineProps<{ scene: keyof typeof images }>()
</script>

<style scoped>
.demo-stage {
  position: relative;
  isolation: isolate;
  min-width: 0;
  overflow: hidden;
  container-type: inline-size;
  aspect-ratio: 3/2;
  background: var(--site-sky);
}
.demo-stage > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.face-box {
  position: absolute;
  left: 39.8%;
  top: 16%;
  width: 25%;
  height: 40%;
  border: 2px solid var(--site-cyan);
  box-shadow:
    0 0 0 1px #12377055,
    inset 0 0 0 1px #12377050;
  border-radius: 3px;
}
.face-box::after {
  content: '';
  position: absolute;
  inset: -3px;
  background:
    linear-gradient(white, white) left top,
    linear-gradient(white, white) right top,
    linear-gradient(white, white) left bottom,
    linear-gradient(white, white) right bottom;
  background-repeat: no-repeat;
  background-size: 12px 3px;
  pointer-events: none;
}
.face-box span,
.art-tags span {
  color: #132148;
  font-weight: 700;
  font-size: clamp(10px, 2.25cqw, 14px);
  line-height: 1.5;
  letter-spacing: 0.015em;
  padding: 0.12em 0.58em;
  box-shadow: 0 2px 6px #20365f2e;
}
.face-box span {
  position: absolute;
  background: var(--site-cyan);
  top: -2px;
  left: -2px;
  transform: translateY(-100%);
  border-radius: 4px 4px 0 0;
}
.art-tags span {
  display: flex;
  align-items: center;
  gap: 6px;
  position: absolute;
  border-radius: 6px;
  background: white;
  box-shadow: 0 3px 18px #14285147;
  white-space: nowrap;
}
.art-tags i {
  display: block;
  width: 7px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #5085d1;
}
.art-tags span:nth-child(2) i {
  background: #ed83b5;
}
.art-tags span:nth-child(3) i {
  background: #24c7e1;
}
.art-tags span:nth-child(1) {
  left: 54%;
  top: 18%;
}
.art-tags span:nth-child(2) {
  left: 28%;
  top: 53%;
}
.art-tags span:nth-child(3) {
  left: 12%;
  top: 24%;
}
</style>
