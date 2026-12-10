/**
 * "مرشد سياحي" / "مرشدة سياحية" from the guide's gender. The API sends
 * `is_female` (or `gender`) once registration collects it; unknown gender
 * reads as the generic "مرشد سياحي" instead of assuming a woman.
 */
export function isFemaleGuide(g: { is_female?: unknown; gender?: unknown } | null | undefined): boolean | null {
  if (!g) return null;
  if (g.is_female === true || g.is_female === 1 || g.is_female === "1") return true;
  if (g.is_female === false || g.is_female === 0 || g.is_female === "0") return false;
  const gender = String(g.gender ?? "").toLowerCase();
  return gender === "female" ? true : gender === "male" ? false : null;
}

export function guideRoleKey(g: { is_female?: unknown; gender?: unknown } | null | undefined): string {
  return isFemaleGuide(g) ? "home.guides.role_f" : "home.guides.role_m";
}
