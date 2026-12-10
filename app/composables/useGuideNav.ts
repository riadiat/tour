/**
 * Open state of the guide's mobile nav drawer (GuideNavDrawer), shared with
 * the ☰ button in GuideTopbar.
 */
export function useGuideNav() {
  const open = useState<boolean>("guide.navOpen", () => false);
  return {
    open,
    toggle: () => (open.value = !open.value),
    close: () => (open.value = false),
  };
}
