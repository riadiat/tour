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
        },
        accent: {
          DEFAULT: "rgb(var(--c-accent) / <alpha-value>)",
          deep: "rgb(var(--c-accent-deep) / <alpha-value>)",
        },
        success: "rgb(var(--c-success) / <alpha-value>)",
        warning: "rgb(var(--c-warning) / <alpha-value>)",
        danger: "rgb(var(--c-danger) / <alpha-value>)",
        info: "rgb(var(--c-info) / <alpha-value>)",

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
      },
      fontFamily: {
        sans: ["Cairo", "system-ui", "sans-serif"],
      },
      borderRadius: {
        control: "7px",
        surface: "8px",
        card: "16px",
      },
      boxShadow: {
        card: "0 0 4px 0 rgba(0, 0, 0, 0.08)",
        "card-hover":
          "0 16px 32px -8px rgba(6, 36, 27, 0.16), 0 4px 12px -2px rgba(6, 36, 27, 0.08)",
        dropdown: "0 8px 24px rgba(0, 0, 0, 0.12)",
        "focus-teal": "0 0 0 3px rgb(var(--c-brand) / 0.16)",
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
