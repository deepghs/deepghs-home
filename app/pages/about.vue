<template>
  <div class="bg-linear-to-b from-primary-50 to-transparent to-80% dark:from-primary-950/50">
    <UContainer class="max-w-5xl py-12 sm:py-20">
      <h1 class="text-4xl font-bold tracking-tight text-primary sm:text-5xl">
        About DeepGHS
      </h1>
      <p class="mt-4 max-w-3xl text-lg text-pretty leading-relaxed text-toned">
        {{ description }}
      </p>
      <div class="mt-10 grid items-start gap-8 md:grid-cols-5 md:gap-12">
        <section class="md:col-span-3">
          <h2 class="text-2xl font-semibold text-highlighted">
            What we build
          </h2>
          <p class="mt-4 leading-relaxed text-toned">
            How do you find the same character across thousands of illustrations?
            Our models can detect faces, tag artwork and compare characters across images.
            You can try them in your browser through
            <ULink to="/projects/spaces" class="text-primary underline underline-offset-4">Spaces</ULink>.
          </p>
          <p class="mt-4 leading-relaxed text-toned">
            For larger projects, we share training datasets and Python libraries.
            Use <strong>waifuc</strong> to prepare an image collection or <strong>imgutils</strong>
            to group similar characters and filter your results.
          </p>
          <div class="mt-6 flex flex-wrap gap-3">
            <UButton to="/projects" trailing-icon="i-lucide-arrow-right" size="lg">
              View projects
            </UButton>
            <UButton to="/members" variant="outline" size="lg">
              Meet the team
            </UButton>
          </div>
        </section>
        <section class="rounded-2xl bg-default p-6 ring ring-default md:col-span-2 sm:p-8">
          <h2 class="text-2xl font-semibold text-highlighted">
            Get involved
          </h2>
          <p class="mt-4 leading-relaxed text-toned">
            Share an idea, report an issue or show us what you’ve built. To join the team,
            send a project you’re proud of and tell us what you’d like to work on.
          </p>
          <div class="mt-5 flex flex-col items-start gap-2">
            <UButton
              to="https://github.com/deepghs"
              target="_blank"
              icon="i-simple-icons-github"
              variant="link"
              class="px-0"
            >
              Explore GitHub
            </UButton>
            <UButton
              to="https://discord.gg/EAW4WqFdKY"
              target="_blank"
              icon="i-simple-icons-discord"
              variant="link"
              class="px-0"
            >
              Join our Discord
            </UButton>
            <UButton
              to="mailto:narugo1992@deepghs.org"
              icon="i-lucide-mail"
              variant="link"
              class="px-0"
            >
              Email us
            </UButton>
          </div>
        </section>
      </div>
    </UContainer>
  </div>
</template>

<script setup lang="ts">
const description = 'DeepGHS (Deep Generative anime Hobbyist Syndicate) is a non-profit community of anime fans and developers building open-source tools for anime and illustration.'

useSeoMeta({
  title: 'About DeepGHS',
  description,
  ogTitle: 'About DeepGHS',
  ogDescription: description
})
</script>
