import { useSyncExternalStore } from "react"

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
