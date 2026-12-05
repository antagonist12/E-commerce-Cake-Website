type StyleValue = string | ((...args: never[]) => string)

/**
 * Returns the object unchanged. It exists so Prettier sorts the Tailwind classes (it is in
 * `tailwindFunctions`, `.prettierrc.json`) and TypeScript checks every value.
 */
export function defineStyles<const T extends Record<string, StyleValue>>(styles: T): T {
  return styles
}
