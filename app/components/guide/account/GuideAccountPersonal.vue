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
          <CompanyButton variant="outline" :disabled="disabled" @click="input?.click()">
            {{ t("guide.account.personal.photo_change") }}
          </CompanyButton>
        </div>
        <p v-if="photoError" class="text-xs text-danger-deep">{{ photoError }}</p>
      </div>

      <img v-if="photo" :src="photo" alt="" class="size-20 rounded-full object-cover" />
      <span v-else class="size-20 rounded-full bg-primary/10" aria-hidden="true" />

      <input ref="input" type="file" accept="image/jpeg,image/png" class="sr-only" tabindex="-1" @change="onPick" />
    </div>

    <!-- Account details: tied to the account, not editable from this page. -->
    <dl v-if="details.length" class="grid gap-3 rounded-tile bg-surface-muted p-4 sm:grid-cols-2">
      <div v-for="d in details" :key="d.key" class="flex min-w-0 flex-col gap-0.5">
        <dt class="text-xs text-fg-muted">{{ d.label }}</dt>
        <dd class="truncate text-sm font-semibold text-fg" :dir="d.ltr ? 'ltr' : undefined" :class="d.ltr ? 'rtl:text-right' : ''">
          {{ d.value }}
        </dd>
      </div>
      <p class="text-xs text-fg-muted sm:col-span-2">{{ t("guide.account.personal.locked_note") }}</p>
    </dl>

    <AppTextField name="job_title" :label="t('guide.account.personal.job_title')" :placeholder="t('guide.account.personal.job_title_ph')" />

    <!-- Gender: drives "مرشدة / مرشد" and the female-guide badge (offer cycle §5). -->
    <CompanyChipField name="gender" :options="genders" :label="t('guide.account.personal.gender')" :check="false" />

    <!-- Coverage cities: multi-select, like the registration step. -->
    <CompanyChipField
      v-if="cities.length"
      name="coverage_city_ids"
      multiple
      :options="cities"
      :label="t('guide.account.personal.coverage')"
      :hint="t('guide.account.personal.coverage_hint')"
    />

    <AppTextArea name="bio" :rows="3" :label="t('guide.account.personal.bio')" />
  </section>
</template>

<script setup lang="ts">
import type { Option } from "~/types";

const props = defineProps<{
  photo: string;
  cities: Option[];
  /** Read-only account details (name, email, phone, experience). */
  info: { name: string; email: string; phone: string; experience: string };
  disabled?: boolean;
}>();

const emit = defineEmits<{ pick: [file: File] }>();

const { t } = useI18n();

const genders = computed(() => [
  { value: "female", label: t("guide.account.personal.gender_female") },
  { value: "male", label: t("guide.account.personal.gender_male") },
]);

const details = computed(() =>
  [
    { key: "name", label: t("guide.account.personal.full_name"), value: props.info.name, ltr: false },
    { key: "email", label: t("guide.account.personal.email"), value: props.info.email, ltr: true },
    { key: "phone", label: t("guide.account.personal.phone"), value: props.info.phone, ltr: true },
    { key: "experience", label: t("guide.account.personal.experience"), value: props.info.experience, ltr: false },
  ].filter((d) => d.value)
);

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
