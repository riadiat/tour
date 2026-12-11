// Scroll reveal for elements marked `data-reveal` (self) or
// `data-reveal="stagger"` (direct children, one after another).
//
// Fail-safe by design: content is only hidden once this plugin "arms" it, and
// it only arms elements that are still below the viewport. So no-JS visitors,
// anything already on screen at load, and anything rendered after a scan all
// stay plainly visible — the worst case is "no animation", never "invisible".
//
// Cost: one shared IntersectionObserver, no scroll listeners, no per-frame JS.
// The motion itself is CSS (opacity + `translate`, compositor-only) in main.css.
export default defineNuxtPlugin((nuxtApp) => {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // "Stop motion" in the accessibility panel (class set during SSR by app.vue).
  if (document.documentElement.classList.contains("a11y-reduce-motion")) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.setAttribute("data-revealed", "");
        io.unobserve(e.target);
      }
    },
    // Fire a little before the element's top reaches the bottom edge's last 8%,
    // so motion happens where the eye is, not off-screen.
    { rootMargin: "0px 0px -8% 0px" }
  );

  function scan() {
    const vh = window.innerHeight;
    document
      .querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal-armed]):not([data-revealed])")
      .forEach((el) => {
        // Already (partly) on screen: leave it exactly as painted. Marked
        // revealed but never armed, so the CSS doesn't replay an entrance.
        if (el.getBoundingClientRect().top < vh) return el.setAttribute("data-revealed", "");
        el.setAttribute("data-reveal-armed", "");
        io.observe(el);
      });
  }

  // Module scripts run after the SSR HTML is parsed, so this first scan arms
  // below-the-fold sections before the user can scroll to them.
  scan();
  nuxtApp.hook("app:mounted", scan);
  nuxtApp.hook("page:finish", () => requestAnimationFrame(scan));
});
