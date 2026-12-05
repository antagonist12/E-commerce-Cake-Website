"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

/** The first page of a visit is already on screen when this runs, so only later pages animate. */
let isFirstPage = true

/**
 * Page change: only the page content (inside <main>) fades in and rises 8px; the navbar and
 * footer live in the layout and don't animate. A layout effect rather than a CSS class: with
 * Cache Components a page you go back to is shown again (React Activity) instead of remounted,
 * and only effects run again then; a CSS animation would not replay.
 */
export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (isFirstPage) {
      isFirstPage = false
      return
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    ref.current?.animate(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 180, easing: "ease-out" }
    )
  }, [])

  return <div ref={ref}>{children}</div>
}
