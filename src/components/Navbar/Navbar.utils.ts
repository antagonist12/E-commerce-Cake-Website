import { useEffect, useState } from "react"

/** True once the page is scrolled more than `threshold` px from the top. */
export function useIsScrolledPast(threshold: number) {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > threshold)

    update() // the page may already be scrolled, e.g. after a reload
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [threshold])

  return isScrolled
}
