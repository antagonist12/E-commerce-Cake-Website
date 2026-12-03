import type { CartLine, NewCartLine } from "@/lib/cart/types"

/** True when two lines are the same product, size and notes (so their quantities can be added). */
function isSameLine(a: NewCartLine, b: NewCartLine) {
  return (
    a.productHandle === b.productHandle &&
    a.variantId === b.variantId &&
    (a.cakeWording ?? "") === (b.cakeWording ?? "") &&
    (a.greetingCard ?? "") === (b.greetingCard ?? "")
  )
}

/**
 * Adds a line to the cart. If the cart already has the exact same product, size and notes,
 * its quantity goes up; otherwise the new line is added at the end with `newId`.
 */
export function addLine(lines: CartLine[], newLine: NewCartLine, newId: string): CartLine[] {
  const existing = lines.find((line) => isSameLine(line, newLine))
  if (existing) {
    return lines.map((line) =>
      line.id === existing.id ? { ...line, quantity: line.quantity + newLine.quantity } : line
    )
  }
  return [...lines, { ...newLine, id: newId }]
}

/** What Edit Cart can change on a line. A note set to undefined is removed. */
export type CartLineChanges = Pick<CartLine, "quantity" | "cakeWording" | "greetingCard">

/**
 * Applies an edit to one line. If the edited line now matches another line exactly (same
 * product, size and notes), the two become one line with their quantities added up.
 */
export function updateLine(lines: CartLine[], id: string, changes: CartLineChanges): CartLine[] {
  const current = lines.find((line) => line.id === id)
  if (!current) return lines

  const updated: CartLine = { ...current, ...changes }
  const twin = lines.find((line) => line.id !== id && isSameLine(line, updated))
  if (twin) {
    return lines
      .filter((line) => line.id !== id)
      .map((line) =>
        line.id === twin.id ? { ...line, quantity: line.quantity + updated.quantity } : line
      )
  }
  return lines.map((line) => (line.id === id ? updated : line))
}

/** Price of one line: unit price times quantity. */
export function getLineTotal(line: CartLine) {
  return line.price * line.quantity
}

/** Sum of all lines in the cart. */
export function getSubtotal(lines: CartLine[]) {
  return lines.reduce((total, line) => total + getLineTotal(line), 0)
}

/**
 * Turns a price as the design shows it into a number.
 *
 * @example
 * parsePrice("1.100") // 1100
 */
export function parsePrice(price: string) {
  return Number(price.replaceAll(".", ""))
}
