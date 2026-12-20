<template>
  <div>
    <SitePageHeader eyebrow="Community" title="Collaborators" :description="description" />
    <div id="collaborators" class="site-shell site-section organizations">
      <section aria-labelledby="partners-title">
        <h2 id="partners-title">
          Project collaborators <span>{{ collaborators.length }}</span>
        </h2>
        <DCollaboratorCard
          v-for="item in collaborators"
          :key="item.name"
          :collaborator="item"
        />
      </section>
      <div>
        <section aria-labelledby="sponsors-title">
          <h2 id="sponsors-title">
            Sponsors <span>{{ sponsors.length }}</span>
          </h2>
          <DCollaboratorCard
            v-for="item in sponsors"
            :key="item.name"
            :collaborator="item"
          />
        </section>
        <section class="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">
            Work with us
          </h2>
          <p class="site-sub">
            Have an idea for a dataset, model or tool? Tell us about your project.
          </p>
          <a :href="'mailto:' + community.email" class="site-action small">
            <UIcon name="i-lucide-mail" /> Contact the team
          </a>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import collaborators from '~/json/collaborators/collaborators.json'
import sponsors from '~/json/collaborators/sponsors.json'
import { description } from '~/json/collaborators/text.json'
import community from '~/json/community.json'

useSeoMeta({ title: 'Collaborators', description, ogTitle: 'Collaborators · DeepGHS', ogDescription: description })
</script>

<style scoped>
.organizations {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  gap: clamp(24px, 4vw, 60px);
}
.organizations h2 {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 11px;
  font-size: clamp(21px, 2vw, 26px);
  margin-bottom: 18px;
}
.organizations h2 span {
  padding: 4px 9px;
  font-size: 13px;
  letter-spacing: normal;
  font-weight: 600;
  color: var(--site-accent);
  background: var(--site-wash);
  border-radius: 8px;
}
.contact {
  margin-top: 20px;
  padding: clamp(22px, 2.4vw, 34px);
  background: linear-gradient(135deg, var(--site-sky), var(--site-wash));
  border-radius: 18px;
}
.contact h2 {
  margin-bottom: 10px;
  font-size: 22px;
}
.contact p {
  margin-bottom: 20px;
  font-size: 15px;
}
@media (max-width: 760px) {
  .organizations {
    grid-template-columns: 1fr;
    gap: 32px;
  }
}
</style>
