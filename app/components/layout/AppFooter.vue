<template>
  <!-- Black footer — the same in light & dark (fixed `footer` palette). -->
  <footer class="w-full bg-footer text-white">
    <div class="mx-auto flex max-w-container flex-col gap-10 px-4 pb-7 pt-12 sm:px-6 md:pt-14 lg:px-12 xl:px-20">
      <FooterNewsletter :title="newsletterCopy.title" :subtitle="newsletterCopy.subtitle" />

      <!--
        Natural RTL flow: brand sits at the start (right in RTL), then the link
        groups, with contact last. Mobile: brand full-width over a 2-col grid;
        md: 4 link columns; lg: one row with a fixed-width brand column.
      -->
      <div
        class="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-[320px_repeat(4,minmax(0,1fr))] lg:gap-10"
      >
        <FooterBrand
          class="col-span-2 md:col-span-4 lg:col-span-1"
          :license-text="licenseText"
          :store-badges="storeBadges"
        />

        <FooterLinkColumn v-for="group in linkGroups" :key="group.title" :title="group.title" :links="group.links" />

        <FooterLinkColumn v-if="contactItems.length" :title="t('footer.contact.title')">
          <li v-for="item in contactItems" :key="item.key">
            <component
              :is="item.href ? 'a' : 'span'"
              :href="item.href || undefined"
              class="inline-flex max-w-full items-center gap-2 text-sm text-white/90"
              :class="{ 'transition hover:text-primary': item.href }"
            >
              <AppIcon :path="item.icon" :size="16" class="shrink-0 text-primary" />
              <span dir="auto" class="truncate">{{ item.text }}</span>
            </component>
          </li>
        </FooterLinkColumn>
      </div>

      <hr class="border-white/[0.12]" />

      <FooterBottomBar :social-links="socialLinks" />
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { newsletterCopy, licenseText, linkGroups, contactItems, storeBadges, socialLinks } = useFooterContent();
</script>
