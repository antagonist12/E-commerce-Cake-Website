/**
 * A style value: a Tailwind class string, or a `cva(...)` variant function.
 */
type StyleValue = string | ((...args: never[]) => string)

/**
 * Declares the `styles` object of a component's `.styles.ts` file.
 *
 * At runtime it returns the object unchanged. It exists for two reasons:
 * 1. Prettier only sorts Tailwind classes inside known function calls, not in plain objects.
 *    `defineStyles` is listed in `tailwindFunctions` in `.prettierrc.json`, so classes here
 *    get sorted automatically.
 * 2. TypeScript checks that every value is a class string or a `cva` function.
 *
 * @example
 * export const styles = defineStyles({
 *   root: "flex flex-col gap-2",
 *   title: "font-heading text-2xl font-bold uppercase",
 * })
 */
export function defineStyles<const T extends Record<string, StyleValue>>(styles: T): T {
  return styles
}
