import type { CartLine } from "@/lib/cart/cart.types"

/**
 * The small line under the product name, e.g. "20cm with cake wording".
 *
 * @example
 * describeLine({ variantTitle: "20cm", cakeWording: "Happy Birthday!", ... })
 * // "20cm with cake wording"
 */
export function describeLine(line: CartLine) {
  const extras = [line.cakeWording && "cake wording", line.greetingCard && "greeting card"].filter(
    Boolean
  )
  return extras.length > 0 ? `${line.variantTitle} with ${extras.join(" and ")}` : line.variantTitle
}
