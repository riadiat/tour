<template>
  <!-- Fields are vee-validate driven: render inside the page's useForm. -->
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("guide.account.personal.title") }}</h2>

    <!-- Photo: text block leads on the start edge, the avatar follows it. -->
    <div class="flex flex-wrap items-center gap-4">
      <div class="flex flex-col gap-1.5">
        <p class="text-sm font-bold text-fg">{{ t("guide.account.personal.photo") }}</p>
        <p class="text-xs text-fg-muted">{{ t("guide.account.personal.photo_hint") }}</p>
        <div class="flex items-center gap-2">
          <CompanyButton v-if="photo" variant="outline" :disabled="disabled" @click="emit('remove')">
            {{ t("guide.account.personal.photo_remove") }}
          </CompanyButton>
          <CompanyButton variant="outline" :disabled="disabled" @click="input?.click()">
            {{ t("guide.account.personal.photo_change") }}
          </CompanyButton>
        </div>
        <p v-if="photoError" class="text-xs text-danger">{{ photoError }}</p>
      </div>

      <img v-if="photo" :src="photo" alt="" class="size-20 rounded-full object-cover" />
      <span v-else class="size-20 rounded-full bg-primary/10" aria-hidden="true" />

      <input ref="input" type="file" accept="image/jpeg,image/png" class="sr-only" tabindex="-1" @change="onPick" />
    </div>

    <!-- Pairs read start → end, as in the design (full name, then display name…). -->
    <div class="grid gap-4 sm:grid-cols-2">
      <AppTextField name="name" :label="t('guide.account.personal.full_name')" autocomplete="name" />
      <AppTextField name="display_name" :label="t('guide.account.personal.display_name')" />
      <AppTextField name="email" type="email" :label="t('guide.account.personal.email')" autocomplete="email" dir="ltr" class="rtl:text-right" />
      <AppTextField name="phone" type="tel" :label="t('guide.account.personal.phone')" autocomplete="tel" dir="ltr" class="rtl:text-right" />
      <AppSelect
        name="city_id"
        :items="cities"
        item-title="label"
        item-value="value"
        :label="t('guide.account.personal.city')"
        :placeholder="t('guide.account.personal.city_ph')"
      />
      <AppSelect
        name="experience_range"
        :items="experiences"
        item-title="label"
        item-value="value"
        :label="t('guide.account.personal.experience')"
        :placeholder="t('guide.account.personal.experience_ph')"
      />
    </div>

    <AppTextArea name="bio" :rows="3" :label="t('guide.account.personal.bio')" />
  </section>
</template>

<script setup lang="ts">
import type { Option } from "~/types";

defineProps<{
  photo: string;
  cities: Option[];
  experiences: Option[];
  disabled?: boolean;
}>();

const emit = defineEmits<{ pick: [file: File]; remove: [] }>();

const { t } = useI18n();
const input = ref<HTMLInputElement | null>(null);
const photoError = ref("");

/** 5 MB cap; JPG / PNG only (the design's hint). */
const MAX_BYTES = 5 * 1024 * 1024;

function onPick(e: Event) {
  const el = e.target as HTMLInputElement;
  const file = el.files?.[0];
  el.value = "";
  if (!file) return;
  photoError.value = "";
  if (!["image/jpeg", "image/png"].includes(file.type)) {
    photoError.value = t("guide.account.personal.photo_type");
    return;
  }
  if (file.size > MAX_BYTES) {
    photoError.value = t("guide.account.personal.photo_size");
    return;
  }
  emit("pick", file);
}
</script>
