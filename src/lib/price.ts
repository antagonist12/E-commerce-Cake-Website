/**
 * Prices are stored as numbers in thousands of rupiah (1100 = IDR 1,100,000), as the design
 * shows them. They are turned into text only when shown, with `formatPrice`.
 */

/** Used when the API sends no currency code. The whole shop sells in rupiah. */
export const DEFAULT_CURRENCY_CODE = "IDR"

/**
 * Formats a price the way the design shows it: Indonesian thousands separator, no currency (the
 * pages say "*All prices shown are in thousands of rupiah").
 *
 * `currencyCode` comes from the API (`currencyCode` of each price). Rupiah is shown as the
 * design wants; any other currency gets its code in front, so it is never mistaken for rupiah.
 *
 * @example
 * formatPrice(1100) // "1.100"
 * formatPrice(85, "IDR") // "85"
 * formatPrice(85, "USD") // "USD 85"
 */
export function formatPrice(value: number, currencyCode = DEFAULT_CURRENCY_CODE) {
  const amount = value.toLocaleString("id-ID")
  return currencyCode === DEFAULT_CURRENCY_CODE ? amount : `${currencyCode} ${amount}`
}
