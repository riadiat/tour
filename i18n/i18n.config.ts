// vue-i18n runtime options (picked up by @nuxtjs/i18n from `i18n/i18n.config.ts`).
//
// Arabic needs six plural forms (zero | one | two | few 3–10 | many 11–99 |
// other 100+), which vue-i18n's built-in rule can't express. We map the CLDR
// category from Intl.PluralRules onto the pipe-separated choice index, so an
// Arabic message is written as:
//
//   "لا توجد جولات | جولة واحدة | جولتان | {count} جولات | {count} جولة | {count} جولة"
//
// and called with the count as the plural argument: t(key, { count: n }, n).
// Messages with fewer than six choices fall back to their last choice.
const AR_CATEGORY_INDEX: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  few: 3,
  many: 4,
  other: 5,
};

const arRules = new Intl.PluralRules("ar");

function arabicPlural(choice: number, choicesLength: number): number {
  const index = AR_CATEGORY_INDEX[arRules.select(Math.abs(choice))] ?? 5;
  return Math.min(index, choicesLength - 1);
}

export default defineI18nConfig(() => ({
  pluralRules: {
    ar: arabicPlural,
  },
}));
