import type { CartLine } from "@/lib/cart/cart.types"

/**
 * The small line under the product name, e.g. "20 cm with cake wording". A product without sizes
 * has no size, so only the extras are shown (or nothing).
 *
 * @example
 * describeLine({ variantTitle: "20 cm", cakeWording: "Happy Birthday!", ... })
 * // "20 cm with cake wording"
 * describeLine({ variantTitle: undefined, greetingCard: "Best wishes", ... })
 * // "With greeting card"
 */
export function describeLine(line: CartLine) {
  const extras = [line.cakeWording && "cake wording", line.greetingCard && "greeting card"].filter(
    Boolean
  )
  const extrasText = extras.join(" and ")

  if (!line.variantTitle) return extrasText ? `With ${extrasText}` : ""
  return extrasText ? `${line.variantTitle} with ${extrasText}` : line.variantTitle
}
