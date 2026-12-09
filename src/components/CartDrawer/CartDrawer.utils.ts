import { useSyncExternalStore } from "react"

const DESKTOP_QUERY = "(min-width: 1024px)"

/**
 * True on desktop (Tailwind `lg`, 1024px+): the cart opens from the right, otherwise from the
 * bottom. Always false on the server; the drawer only renders once opened, in the browser, so
 * there is no mismatch.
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
