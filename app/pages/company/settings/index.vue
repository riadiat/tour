<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.settings.title')" :subtitle="t('company.settings.subtitle')">
      <template v-if="profile" #actions>
        <CompanyButton type="submit" :form="FORM_ID" :disabled="saving">
          {{ saving ? t("company.settings.saving") : t("company.settings.save") }}
        </CompanyButton>
        <CompanyButton variant="outline" :disabled="saving" @click="cancel">{{ t("company.settings.cancel") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyComingSoon v-if="unavailable" section />

    <CompanyLoadState
      v-else-if="!profile"
      :pending="pending"
      :error="error || !pending"
      :rows="3"
      row-class="h-[180px]"
      @retry="refresh()"
    />

    <template v-else>
      <p
        v-if="saveMessage"
        class="rounded-xl border px-4 py-3 text-sm"
        :class="saveOk ? 'border-success/40 bg-success/10 text-success-deep' : 'border-danger/40 bg-danger/10 text-danger-deep'"
        :role="saveOk ? 'status' : 'alert'"
      >
        {{ saveMessage }}
      </p>

      <!-- Section shortcuts: each scrolls to its card. -->
      <CompanyChipTabs v-model="section" :options="tabs" shape="rounded" @update:model-value="jump" />

      <!-- Profile and licences lead on the start edge; account cards trail. -->
      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div class="flex min-w-0 flex-col gap-5">
          <form :id="FORM_ID" novalidate class="scroll-mt-28" data-section="profile" @submit.prevent="onSubmit">
            <CompanySettingsProfile v-model:file="logoFile" :name="profile.nameAr || user.name" :logo="profile.logo" />
          </form>
          <div class="scroll-mt-28" data-section="licenses">
            <CompanySettingsLicenses :items="profile.licenses" />
          </div>
        </div>

        <div class="flex min-w-0 flex-col gap-5">
          <div class="scroll-mt-28" data-section="bank"><CompanySettingsBank :bank="profile.bank" /></div>
          <div class="scroll-mt-28" data-section="team"><CompanySettingsTeam :members="members" /></div>
          <div class="scroll-mt-28" data-section="notifications"><CompanySettingsNotifications /></div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const FORM_ID = "company-settings";
const SECTIONS = ["profile", "licenses", "bank", "team", "notifications"] as const;
type Section = (typeof SECTIONS)[number];

const { t } = useI18n();
const { user } = useCompanyDashboard();
const { user: account } = useAuth();
const { profile, saving, save, pending, error, unavailable, refresh } = useCompanySettings();

const section = ref<Section>("profile");
const tabs = computed<ChipTab<Section>[]>(() => SECTIONS.map((s) => ({ value: s, label: t(`company.settings.sections.${s}`) })));

function jump(s: Section) {
  document.querySelector(`[data-section="${s}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** With no team list from the API, the signed-in owner is the only member shown. */
const members = computed(() => {
  if (profile.value?.members.length) return profile.value.members;
  return user.value.name ? [{ id: "me", name: user.value.name, role: t("company.settings.owner") }] : [];
});

const schema = computed(() =>
  toTypedSchema(
    z.object({
      nameAr: z.string().trim().min(2, t("company.settings.errors.name")).max(120),
      nameEn: z.string().trim().max(120).optional(),
      email: z.string().trim().email(t("company.settings.errors.email")),
      phone: z.string().trim().min(9, t("company.settings.errors.phone")).max(20),
      cities: z.string().optional(),
      languages: z.string().optional(),
      bio: z.string().trim().max(600, t("company.settings.errors.bio")).optional(),
    })
  )
);

const { handleSubmit, resetForm } = useForm({ validationSchema: schema });
const logoFile = ref<File | null>(null);
const saveMessage = ref("");
const saveOk = ref(false);

/** Fill the form from the API (on load, after saving, and on "cancel"). */
function fill() {
  const p = profile.value;
  if (!p) return;
  logoFile.value = null;
  resetForm({
    values: {
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      email: p.email || account.value?.email || "",
      phone: p.phone || account.value?.phone || "",
      cities: p.cities,
      languages: p.languages,
      bio: p.bio,
    },
  });
}
watch(profile, fill, { immediate: true });

function cancel() {
  saveMessage.value = "";
  fill();
}

const onSubmit = handleSubmit(async (v) => {
  saveMessage.value = "";
  try {
    await save({ nameAr: v.nameAr, nameEn: v.nameEn ?? "", email: v.email, phone: v.phone, bio: v.bio ?? "", logo: logoFile.value });
    saveOk.value = true;
    saveMessage.value = t("company.settings.saved");
  } catch (e) {
    saveOk.value = false;
    const code = rawStatus(e);
    saveMessage.value =
      code === 404 || code === 405
        ? t("company.settings.save_unavailable")
        : (e as { data?: { message?: string } })?.data?.message || t("company.common.error");
  }
});

useSeoMeta({ title: () => t("company.settings.title") });
</script>
