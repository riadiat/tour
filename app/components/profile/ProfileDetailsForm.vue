<template>
  <section class="flex flex-col gap-5 rounded-panel border border-border bg-surface p-5 sm:p-6">
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-xl font-bold text-primary-darkest">{{ t("profile.details_title") }}</h2>
      <button type="button" class="text-sm font-semibold text-primary-deep transition hover:text-primary-deep" @click="emit('close')">
        {{ t("profile.details_back") }}
      </button>
    </div>

    <p v-if="loadFailed" class="rounded-xl bg-danger/10 px-4 py-3 text-meta font-semibold text-danger-deep" role="alert">
      {{ t("profile.details_load_error") }}
    </p>

    <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save" @focusout="onBlur">
      <AuthField :label="t('profile.details_name')" required :error="errors.name">
        <template #default="{ id, invalid }">
          <AuthInput :id="id" v-model="form.name" data-field="name" autocomplete="name" :invalid="invalid" />
        </template>
      </AuthField>

      <AuthField :label="t('profile.details_email')" :required="emailRequired" :error="errors.email">
        <template #default="{ id, invalid }">
          <AuthInput :id="id" v-model="form.email" data-field="email" type="email" autocomplete="email" :invalid="invalid" />
        </template>
      </AuthField>

      <AuthField :label="t('profile.details_phone')" required :error="errors.phone">
        <template #default="{ id, invalid }">
          <AuthInput :id="id" v-model="form.phone" data-field="phone" type="tel" autocomplete="tel-national" :invalid="invalid">
            <template #prefix><span dir="ltr">{{ phoneCodeLabel }}</span></template>
          </AuthInput>
        </template>
      </AuthField>

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-meta font-semibold text-danger-deep" role="alert">
        {{ formError }}
      </p>
      <p v-if="savedOk" class="rounded-xl bg-primary/10 px-4 py-3 text-meta font-semibold text-primary-deep" role="status">
        {{ t("profile.details_saved") }}
      </p>

      <div class="flex justify-end">
        <button
          type="submit"
          class="flex min-w-36 items-center justify-center gap-2 rounded-xl bg-primary-fill px-6 py-3 text-sm font-bold text-white transition hover:bg-primary-fill-hover disabled:cursor-wait disabled:opacity-60"
          :disabled="saving || !dirty"
          :aria-busy="saving || undefined"
        >
          <AppSpinner v-if="saving" :size="16" />
          {{ saving ? t("auth.saving") : t("profile.details_save") }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
import type { ApiResponse, User } from "~/types";

/**
 * "بياناتي" — edit the account's name, email and phone.
 * GET user/me (via useAuth().fetchUser) → PUT user/me { name, email, phone_code, phone }.
 * On success the cached account is replaced with the response, so the card,
 * header and greeting update at once; the data is the server's, so it
 * survives a refresh.
 */
const emit = defineEmits<{ close: []; saved: [User] }>();

const { t } = useI18n();
const api = useApi();
const { user, fetchUser, setUser } = useAuth();

const loadFailed = ref(false);
const saving = ref(false);
const savedOk = ref(false);
const formError = ref<string | null>(null);
const errors = reactive<{ name?: string; email?: string; phone?: string }>({});

const form = reactive({ name: "", email: "", phone: "", phoneCode: "+966" });
const initial = ref("");

function fill(u: User | null) {
  form.name = u?.name ?? "";
  form.email = u?.email ?? "";
  form.phoneCode = u?.phone_code ? `+${String(u.phone_code).replace(/\D/g, "")}` : "+966";
  form.phone = String(u?.phone ?? "");
  initial.value = JSON.stringify(form);
}

// Always the server's current copy (not a possibly stale cache), fetched once
// during SSR and hydrated on the client.
const { data: account } = await useAsyncData("profile-details-me", () => fetchUser(true));
if (account.value) fill(account.value);
else loadFailed.value = true;

const dirty = computed(() => JSON.stringify(form) !== initial.value);
// Phone-only accounts have no email (`email: null`): it stays optional for them.
const emailRequired = computed(() => !!user.value?.email);
const phoneCodeLabel = computed(() => (form.phoneCode === "+966" ? `🇸🇦 ${form.phoneCode}` : form.phoneCode));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function nationalPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  const cc = form.phoneCode.replace(/\D/g, "");
  if (d.startsWith(`00${cc}`)) d = d.slice(cc.length + 2);
  else if (d.startsWith(cc) && d.length > 9) d = d.slice(cc.length);
  return d.replace(/^0+/, "");
}

type Field = "name" | "email" | "phone";
const rules: Record<Field, () => string | undefined> = {
  name: () => {
    const n = form.name.trim();
    if (!n) return t("auth.required");
    return n.length >= 2 ? undefined : t("auth.visitor.err_name_min", { min: 2 });
  },
  email: () => {
    const e = form.email.trim();
    if (!e) return emailRequired.value ? t("auth.required") : undefined;
    return EMAIL_RE.test(e) ? undefined : t("auth.login.err_email");
  },
  phone: () => {
    if (!form.phone.trim()) return t("auth.required");
    const d = nationalPhone(form.phone);
    const ok = form.phoneCode === "+966" ? /^5\d{8}$/.test(d) : d.length >= 6 && d.length <= 14;
    return ok ? undefined : t("auth.err_phone");
  },
};

// Re-validate a field on every change once it has been touched (blurred with a
// value, or submitted), so an error clears as soon as the value is valid.
const touched = new Set<Field>();
for (const f of Object.keys(rules) as Field[]) {
  watch(() => form[f], () => {
    savedOk.value = false;
    if (touched.has(f)) errors[f] = rules[f]();
  });
}
function onBlur(e: FocusEvent) {
  const f = (e.target as HTMLElement | null)?.dataset?.field as Field | undefined;
  if (!f || !(f in rules)) return;
  if (!touched.has(f) && !form[f].trim()) return;
  touched.add(f);
  errors[f] = rules[f]();
}

async function save() {
  if (saving.value) return;
  formError.value = null;
  savedOk.value = false;
  let ok = true;
  for (const f of Object.keys(rules) as Field[]) {
    touched.add(f);
    errors[f] = rules[f]();
    if (errors[f]) ok = false;
  }
  if (!ok) return;

  saving.value = true;
  try {
    const res = await api<ApiResponse<User>>("user/me", {
      method: "PUT",
      body: {
        name: form.name.trim().replace(/\s+/g, " "),
        email: form.email.trim() || null,
        phone_code: form.phoneCode,
        phone: nationalPhone(form.phone),
      },
    });
    // Trust the server's copy. The PUT response's shape isn't documented: use
    // it only when it really is the account (`data` or `data.user`), otherwise
    // re-read `GET user/me`. Either way the shared `useAuth().user` is replaced,
    // so the header name / avatar update without a reload.
    const body = res?.data as unknown as { user?: User } | User | null | undefined;
    const candidate = (body && typeof body === "object" && "user" in body ? body.user : body) as User | null | undefined;
    const updated =
      candidate && typeof candidate === "object" && !Array.isArray(candidate) && typeof candidate.name === "string"
        ? candidate
        : await fetchUser(true);
    if (updated) {
      setUser({ ...user.value, ...updated } as User);
      fill(updated);
      emit("saved", updated);
    }
    savedOk.value = true;
    // The dashboard greeting / card read the name from there too.
    await refreshNuxtData("my-dashboard");
  } catch (e) {
    const { message, fields } = parseAuthError(e);
    errors.name = fields.name;
    errors.email = fields.email;
    errors.phone = fields.phone ?? fields.phone_code;
    const placed = !!(errors.name || errors.email || errors.phone);
    formError.value = placed ? null : (message ?? t("profile.details_error"));
  } finally {
    saving.value = false;
  }
}
</script>
