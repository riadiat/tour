// Reader accessibility preferences (ported from riadiat-nuxt4's
// تسهيلات الوصول panel), redone without Pinia.
//
// Like useTheme(), the preferences live in a cookie mirrored into useState, so
// SSR already knows them: app.vue binds the <html> classes and the font-scale
// variable from here, and the first paint is the adjusted page, with no flash
// of the default one. The CSS effects are in app/assets/css/accessibility.css.

export interface AccessibilityPrefs {
  /** Root font size in percent: 80 to 150, in steps of 10. */
  fontScale: number;
  highContrast: boolean;
  /** Wider letter, word and line spacing (helps readers with dyslexia). */
  readableText: boolean;
  highlightLinks: boolean;
  reduceMotion: boolean;
}

export const FONT_SCALE_MIN = 80;
export const FONT_SCALE_MAX = 150;
const FONT_SCALE_STEP = 10;
const MAX_AGE = 60 * 60 * 24 * 365; // 1 year

const DEFAULTS: AccessibilityPrefs = {
  fontScale: 100,
  highContrast: false,
  readableText: false,
  highlightLinks: false,
  reduceMotion: false,
};

// The cookie is user-controlled input: keep only known keys of the right type.
function sanitize(raw: unknown): AccessibilityPrefs {
  const d = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const bool = (k: keyof AccessibilityPrefs) =>
    typeof d[k] === "boolean" ? (d[k] as boolean) : (DEFAULTS[k] as boolean);
  const scale = Number(d.fontScale);
  return {
    fontScale: Number.isFinite(scale)
      ? Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, Math.round(scale / 10) * 10))
      : DEFAULTS.fontScale,
    highContrast: bool("highContrast"),
    readableText: bool("readableText"),
    highlightLinks: bool("highlightLinks"),
    reduceMotion: bool("reduceMotion"),
  };
}

export function useAccessibility() {
  const cookie = useCookie<Partial<AccessibilityPrefs> | null>("a11y", {
    default: () => null,
    maxAge: MAX_AGE,
    path: "/",
    sameSite: "lax",
  });

  const prefs = useState<AccessibilityPrefs>("a11y-prefs", () => sanitize(cookie.value));
  const panelOpen = useState("a11y-panel-open", () => false);

  // True when anything differs from the defaults: drives the "on" badge and
  // the ring on the floating button.
  const isActive = computed(() =>
    (Object.keys(DEFAULTS) as (keyof AccessibilityPrefs)[]).some((k) => prefs.value[k] !== DEFAULTS[k])
  );

  function set<K extends keyof AccessibilityPrefs>(key: K, value: AccessibilityPrefs[K]) {
    prefs.value = sanitize({ ...prefs.value, [key]: value });
    // Store nothing once everything is back to the defaults.
    cookie.value = isActive.value ? { ...prefs.value } : null;
  }

  function stepFontScale(direction: 1 | -1) {
    set("fontScale", prefs.value.fontScale + direction * FONT_SCALE_STEP);
  }

  function resetAll() {
    prefs.value = { ...DEFAULTS };
    cookie.value = null;
  }

  /** Classes app.vue puts on <html>. */
  const htmlClasses = computed(() =>
    [
      panelOpen.value && "a11y-panel-open",
      prefs.value.highContrast && "a11y-contrast",
      prefs.value.readableText && "a11y-readable",
      prefs.value.highlightLinks && "a11y-links",
      prefs.value.reduceMotion && "a11y-reduce-motion",
    ].filter(Boolean) as string[]
  );

  return { prefs, panelOpen, isActive, set, stepFontScale, resetAll, htmlClasses };
}

/**
 * Whether motion should be avoided: the panel's "stop motion" setting or the
 * OS-level prefers-reduced-motion. Use it for JS-driven motion that CSS can't
 * stop, such as carousel autoplay. Must be called in a component's setup.
 */
export function useReducedMotion() {
  const { prefs } = useAccessibility();
  const system = ref(false);

  onMounted(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    system.value = mq.matches;
    const onChange = (e: MediaQueryListEvent) => (system.value = e.matches);
    mq.addEventListener("change", onChange);
    onBeforeUnmount(() => mq.removeEventListener("change", onChange));
  });

  return computed(() => system.value || prefs.value.reduceMotion);
}
