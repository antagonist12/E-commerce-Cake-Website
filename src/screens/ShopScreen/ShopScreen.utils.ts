import type { ProductSummary } from "@/lib/product/product.types"

/** The typed text as a number, "640" → 640 (the cards' unit, thousands); "" → null (no limit). */
function parsePrice(digits: string): number | null {
  return digits === "" ? null : Number(digits)
}

/**
 * Cakes priced from `minDigits` to `maxDigits`, both included. An empty box does not limit that
 * side, so min only, max only, both or neither all work.
 *
 * @example filterByPrice(products, "100", "640") // cakes from 100 to 640
 */
export function filterByPrice(products: ProductSummary[], minDigits: string, maxDigits: string) {
  const min = parsePrice(minDigits)
  const max = parsePrice(maxDigits)
  return products.filter(
    (product) => (min === null || product.price >= min) && (max === null || product.price <= max)
  )
}
