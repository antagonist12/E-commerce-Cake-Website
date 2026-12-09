import type { CartLine } from "@/lib/cart/cart.types"

/**
 * The custom texts on a line, in order: cake wording, then greeting card. Only those filled in.
 *
 * @example
 * getLineExtras({ cakeWording: "Happy Birthday!", greetingCard: undefined, ... })
 * // [{ key: "wording", label: "Wording", text: "Happy Birthday!" }]
 */
export function getLineExtras(line: CartLine) {
  const extras = [
    { key: "wording", label: "Wording", text: line.cakeWording },
    { key: "card", label: "Card", text: line.greetingCard },
  ]
  return extras.filter((extra): extra is typeof extra & { text: string } => Boolean(extra.text))
}
