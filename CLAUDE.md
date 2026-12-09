# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm** (see `pnpm-workspace.yaml`); use it, not npm/yarn.

```bash
pnpm dev        # dev server on http://localhost:3000
pnpm build      # production build (SSR)
pnpm generate   # static/prerendered build
pnpm preview    # serve the production build locally
```

There is no test runner or ESLint config in the repo. Type checking is **not** on the dev/build hot path (`typescript.typeCheck: false` in `nuxt.config.ts`); run `pnpm exec vue-tsc --noEmit` as a separate gate when you need it. `nuxt prepare` runs automatically on `postinstall` to regenerate `.nuxt/` types.

Set `API_BASE` in a `.env` file to point at the backend (consumed as `runtimeConfig.public.apiBaseURL`).

## Architecture

Nuxt 4 SSR app — a bilingual tours/travel starter. Source lives under `app/` (Nuxt 4 srcDir), locale files under `i18n/locales/`.

**State without Pinia.** The project deliberately uses composables + `useState` instead of a store. Cross-cutting state is SSR-safe and cookie-backed so it survives reload and is correct on first paint:
- `useAuth()` — bearer token in an HttpOnly `tour_auth_token` cookie (renamed from `auth_token` to avoid localhost collisions with other apps), user in `useState`. `logout()` clears both and redirects to `/login`.
- `useTheme()` — `light`/`dark` in a `theme` cookie mirrored into `useState`. `app.vue` binds `<html class="dark">` from it via `useHead`, so SSR emits the correct theme with no flash.

**API layer.** `app/plugins/api.ts` creates one configured `ofetch` instance, injected as `$api` and surfaced through `useApi()` — the single entry point to the backend. It auto-attaches `Accept: application/json` and the bearer token, and redirects to `/login` on a 401 **only when a token was actually sent** (anonymous 401s must not hijack navigation). Build feature-specific API composables on top of `useApi()` (see the worked example in `app/composables/useApi.ts`); prefer wrapping it in `useAsyncData`/`useFetch` for SSR hydration.

**i18n / RTL.** Arabic (`ar`, RTL) is the default and **unprefixed** locale; English (`en`, LTR) is served under `/en` (`strategy: prefix_except_default`). `app.vue` binds `<html lang/dir>` from the active locale. Because layouts flip between LTR and RTL, **always use logical CSS utilities** (`ps-*`/`pe-*`, `ms-*`/`me-*`, `start-*`/`end-*`, `rtl:`/`ltr:` variants) — never `left`/`right`. Use `useLocalePath()` for internal links and `useSwitchLocalePath()` to switch language. UI strings belong in `i18n/locales/{ar,en}.json` and are read via `t()`; keep both files in sync.

**Components.** Flat auto-import tree with `pathPrefix: false` — a component is referenced by **filename alone** regardless of subfolder (e.g. `<AppHeader />`, `<AppTextField />` live under `components/layout/` and `components/ui/`). Form fields (`AppTextField`, `AppSelect`, `AppRadioGroup`, `AppTextArea`, `AppPasswordField`) are **vee-validate driven**: they take a `name` prop and call `useField(() => props.name)` internally, so they must render inside a `useForm` context. See `app/pages/index.vue` for the pattern — a locale-aware `computed` zod schema passed through `toTypedSchema` to `useForm`.

**Icons.** `AppIcon` renders a single MDI path as inline SVG. Import path constants from `@mdi/js` (e.g. `import { mdiMenu } from "@mdi/js"`) and pass as `:path` — keeps icons tree-shakeable, no icon webfont.

**Theming / styling.** Tailwind semantic color utilities (`bg-surface`, `text-fg-muted`, `border-border`, `bg-primary`, etc.) are wired in `tailwind.config.ts` to CSS custom properties defined in `app/assets/css/main.css`. Brand hues stay constant across light/dark; only the neutral ramp (`--c-bg`, `--c-surface`, `--c-fg*`, `--c-border`) flips under `.dark`. Channels are stored as space-separated RGB triplets so opacity modifiers like `bg-primary/10` work. **Prefer these semantic tokens over raw Tailwind colors** so dark mode and rebranding stay centralized. Custom radii (`rounded-control`/`-surface`/`-card`), shadows (`shadow-card`/`-card-hover`/`-dropdown`/`-focus-teal`), and `max-w-container` are also defined there.
