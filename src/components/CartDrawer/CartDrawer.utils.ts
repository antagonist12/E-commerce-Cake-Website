import { useSyncExternalStore } from "react"

import type { CartLine } from "@/lib/cart/types"

const DESKTOP_QUERY = "(min-width: 1024px)"

/**
 * True on desktop screens (Tailwind `lg`, 1024px and up). Used to open the cart from the
 * right on desktop and from the bottom on mobile. On the server it is always false; the
 * drawer is only rendered once it is opened, in the browser, so this never causes a mismatch.
 */
export function useIsDesktop() {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(DESKTOP_QUERY)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false
  )
}

/**
 * Formats a price in thousands of rupiah the way the design shows it.
 *
 * @example
 * formatPrice(1360) // "1.360"
 */
export function formatPrice(value: number) {
  return value.toLocaleString("id-ID")
}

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
