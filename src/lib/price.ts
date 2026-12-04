/**
 * Prices are stored as numbers in thousands of rupiah (1100 = IDR 1,100,000), as the design
 * shows them. They are turned into text only when shown, with `formatPrice`.
 */

/**
 * Formats a price the way the design shows it: Indonesian thousands separator, no currency.
 *
 * @example
 * formatPrice(1100) // "1.100"
 * formatPrice(85) // "85"
 */
export function formatPrice(value: number) {
  return value.toLocaleString("id-ID")
}
