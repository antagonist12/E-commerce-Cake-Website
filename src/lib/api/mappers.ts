/* Mapping helpers shared by the products and cart services. */

import { DEFAULT_CURRENCY_CODE } from "@/lib/price"

export const FALLBACK_IMAGE_URL = "/images/home/product-placeholder.jpg"

/**
 * Full rupiah → thousands, as the design shows prices.
 *
 * @example toThousands("850000.0") // 850
 */
export function toThousands(amount: string | number) {
  return Number(amount) / 1000
}

/** "IDR" when the API leaves the currency out. */
export function toCurrencyCode(money: { currencyCode?: string } | undefined) {
  return money?.currencyCode || DEFAULT_CURRENCY_CODE
}

/**
 * @example toSizeTitle("24") // "24 cm"
 * @example toSizeTitle("Slice") // "Slice"
 */
export function toSizeTitle(title: string) {
  return /^\d+$/.test(title) ? `${title} cm` : title
}

/** Shopify's variant title for a product without sizes: no size is shown. */
export const NO_SIZE_TITLE = "Default Title"
