import type { Config } from "tailwindcss";

// Theme colors are driven by CSS custom properties defined in
// app/assets/css/main.css. Brand hues (primary/accent/status) are constant
// across light & dark; the neutral surface/text/border ramp flips in `.dark`.
// Channels are stored as space-separated RGB triplets so Tailwind's
// `<alpha-value>` opacity modifiers (e.g. `bg-primary/10`) keep working.
export default <Partial<Config>>{
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "rgb(var(--c-brand) / <alpha-value>)",
          deep: "rgb(var(--c-brand-deep) / <alpha-value>)",
          darkest: "rgb(var(--c-brand-darkest) / <alpha-value>)",
          // AA-safe solid fill under white text (constant in light & dark).
          fill: "rgb(var(--c-brand-fill) / <alpha-value>)",
          "fill-hover": "rgb(var(--c-brand-fill-hover) / <alpha-value>)",
          // Teal for text/icons on dark-teal surfaces (footer, dark promos).
          light: "rgb(var(--c-brand-light) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--c-accent) / <alpha-value>)",
          deep: "rgb(var(--c-accent-deep) / <alpha-value>)",
          // Constant ember under white text (badges). Never a button.
          fill: "rgb(var(--c-accent-fill) / <alpha-value>)",
        },
        // Status: DEFAULT = bright hue for fills/tints/dots; deep = text-safe ink.
        success: {
          DEFAULT: "rgb(var(--c-success) / <alpha-value>)",
          deep: "rgb(var(--c-success-deep) / <alpha-value>)",
        },
        warning: {
          DEFAULT: "rgb(var(--c-warning) / <alpha-value>)",
          deep: "rgb(var(--c-warning-deep) / <alpha-value>)",
        },
        danger: {
          DEFAULT: "rgb(var(--c-danger) / <alpha-value>)",
          deep: "rgb(var(--c-danger-deep) / <alpha-value>)",
        },
        info: {
          DEFAULT: "rgb(var(--c-info) / <alpha-value>)",
          deep: "rgb(var(--c-info-deep) / <alpha-value>)",
        },
        // Categorical data hue (calendar offers, "purple" badge tone). Never an action.
        plum: {
          DEFAULT: "rgb(var(--c-plum) / <alpha-value>)",
          deep: "rgb(var(--c-plum-deep) / <alpha-value>)",
        },

        // Theme-dependent neutrals (flip in .dark)
        bg: "rgb(var(--c-bg) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--c-surface) / <alpha-value>)",
          muted: "rgb(var(--c-surface-2) / <alpha-value>)",
        },
        fg: {
          DEFAULT: "rgb(var(--c-fg) / <alpha-value>)",
          muted: "rgb(var(--c-fg-muted) / <alpha-value>)",
          subtle: "rgb(var(--c-fg-subtle) / <alpha-value>)",
        },
        border: "rgb(var(--c-border) / <alpha-value>)",

        // Fixed footer palette (same in light & dark).
        footer: {
          DEFAULT: "rgb(var(--c-footer-bg) / <alpha-value>)",
          muted: "rgb(var(--c-footer-muted) / <alpha-value>)",
          card: "rgb(var(--c-footer-card) / <alpha-value>)",
          "card-fg": "rgb(var(--c-footer-card-fg) / <alpha-value>)",
          "card-muted": "rgb(var(--c-footer-card-muted) / <alpha-value>)",
          cta: "rgb(var(--c-footer-cta) / <alpha-value>)",
          "cta-hover": "rgb(var(--c-footer-cta-hover) / <alpha-value>)",
          "input-border": "rgb(var(--c-footer-input-border) / <alpha-value>)",
          "input-placeholder": "rgb(var(--c-footer-input-placeholder) / <alpha-value>)",
        },

        // Fixed light ramp for always-light surfaces (auth flow). Never flips.
        ink: {
          DEFAULT: "rgb(var(--c-ink) / <alpha-value>)",
          body: "rgb(var(--c-ink-body) / <alpha-value>)",
          muted: "rgb(var(--c-ink-muted) / <alpha-value>)",
          subtle: "rgb(var(--c-ink-subtle) / <alpha-value>)",
          line: "rgb(var(--c-ink-line) / <alpha-value>)",
          divider: "rgb(var(--c-ink-divider) / <alpha-value>)",
          faint: "rgb(var(--c-ink-faint) / <alpha-value>)",
          wash: "rgb(var(--c-ink-wash) / <alpha-value>)",
        },
      },
      fontFamily: {
        // Self-hosted Somar (app/assets/css/fonts.css) + its metric-matched fallback.
        sans: ["Somar", "Somar Fallback", "Arial", "sans-serif"],
      },
      borderRadius: {
        control: "7px",
        surface: "8px",
        tile: "10px", // small cards, menus, compact buttons
        card: "16px",
        panel: "20px", // large panels and hero search surfaces
      },
      // Intermediate UI sizes from the design spec, between Tailwind's steps.
      // Size only (no line-height), so they behave like the px values they
      // replaced but scale with the user's root font size.
      fontSize: {
        meta: "0.8125rem", // 13px: chips, meta rows, compact labels
        ui: "0.9375rem", // 15px: dense UI body, list items
        lead: "1.0625rem", // 17px: prominent CTAs and lead lines
      },
      boxShadow: {
        card: "0 0 4px 0 rgba(0, 0, 0, 0.08)",
        "card-hover":
          "0 16px 32px -8px rgba(6, 36, 27, 0.16), 0 4px 12px -2px rgba(6, 36, 27, 0.08)",
        dropdown: "0 8px 24px rgba(0, 0, 0, 0.12)",
        "focus-teal": "0 0 0 3px rgb(var(--c-brand) / 0.16)",
        // Cinematic CTA glow over photography (hero). Brand-tinted, never black.
        "glow-teal": "0 14px 38px -12px rgb(var(--c-brand) / 0.8)",
        "glow-teal-hover": "0 18px 44px -12px rgb(var(--c-brand) / 0.9)",
      },
      transitionTimingFunction: {
        state: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      maxWidth: {
        container: "1400px",
      },
    },
  },
};
