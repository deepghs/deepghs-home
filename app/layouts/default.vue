<template>
  <div class="site-layout">
    <a href="#main" class="skip-to-content">Skip to content</a>
    <SiteHeader />
    <main id="main" tabindex="-1">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>
