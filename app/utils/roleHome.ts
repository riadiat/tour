/**
 * Where an account lands after signing in without a `?redirect=`: guides and
 * companies on their dashboard, everyone else on the home page. Unlocalized:
 * wrap it in `localePath()`.
 */
export function signInHome(type: unknown): string {
  return type === "guide" ? "/guide" : type === "company" ? "/company" : "/";
}
