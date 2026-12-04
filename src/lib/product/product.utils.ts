import type { ProductSummary } from "./product.types"

/**
 * Badges by position in a list, counted from 1 (the first card is 1), e.g.
 * `{ 1: "Best Seller", 3: "Seasonal" }`. Each screen keeps its own list in one constant.
 */
export type DemoBadges = Readonly<Record<number, string>>

/**
 * Demo badges: the API sends no bestseller/seasonal yet. Remove when it does.
 *
 * Puts a badge on the products at the given positions, so the badge design can be seen with real
 * API data. The positions are fixed (no randomness), so the page looks the same on every visit.
 * A badge from the API always wins: a product that already has one keeps it. A position past the
 * end of the list is skipped.
 */
export function withDemoBadges(products: ProductSummary[], badges: DemoBadges): ProductSummary[] {
  return products.map((product, index) => {
    const demoBadge = badges[index + 1]
    if (product.badge || !demoBadge) return product
    return { ...product, badge: demoBadge }
  })
}
