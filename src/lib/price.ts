/* Prices are numbers in thousands of rupiah (1100 = IDR 1,100,000), formatted only when shown. */

export const DEFAULT_CURRENCY_CODE = "IDR"

/**
 * No currency for rupiah (the pages say so); another currency gets its code in front.
 *
 * @example formatPrice(1100) // "1.100"
 * @example formatPrice(85, "USD") // "USD 85"
 */
export function formatPrice(value: number, currencyCode = DEFAULT_CURRENCY_CODE) {
  const amount = value.toLocaleString("id-ID")
  return currencyCode === DEFAULT_CURRENCY_CODE ? amount : `${currencyCode} ${amount}`
}
