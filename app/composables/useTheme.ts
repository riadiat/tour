export type ThemeMode = "light" | "dark";

const THEME_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/**
 * Light/dark theme state.
 *
 * The value is persisted in a cookie so it's readable during SSR — app.vue
 * binds `<html class="dark">` from it via useHead, which means the correct
 * theme is present in the very first paint (no flash of the wrong theme).
 * Toggling updates the shared useState, which re-renders that binding.
 */
export function useTheme() {
  const cookie = useCookie<ThemeMode>("theme", {
    default: () => "light",
    maxAge: THEME_MAX_AGE,
    path: "/",
    sameSite: "lax",
  });

  const theme = useState<ThemeMode>("theme", () => cookie.value);

  const isDark = computed(() => theme.value === "dark");

  function setTheme(mode: ThemeMode) {
    theme.value = mode;
    cookie.value = mode;
  }

  function toggle() {
    setTheme(theme.value === "dark" ? "light" : "dark");
  }

  return { theme, isDark, setTheme, toggle };
}
