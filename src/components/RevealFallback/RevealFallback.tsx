"use client"

import { useEffect } from "react"

const REVEAL_SELECTOR = ".reveal, .reveal-md, .reveal-sm"

/**
 * Scroll reveal for browsers without CSS scroll-driven animations (see globals.css "Scroll
 * reveal"). Elements below the fold get `data-reveal="hidden"` and `"shown"` once they come into
 * view. Elements already in view are left alone, and nothing is ever hidden without JS, with
 * reduced motion, or in a browser that does the reveal itself. Renders nothing.
 */
export function RevealFallback() {
  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (isReduced || CSS.supports("animation-timeline", "view()")) return
    if (!("IntersectionObserver" in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute("data-reveal", "shown")
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    )

    const hiddenElements: Element[] = []
    for (const element of document.querySelectorAll(REVEAL_SELECTOR)) {
      // Only the ones that reveal at this screen width (see `--reveal-on` in globals.css).
      if (getComputedStyle(element).getPropertyValue("--reveal-on").trim() !== "1") continue
      if (element.getBoundingClientRect().top < window.innerHeight) continue
      element.setAttribute("data-reveal", "hidden")
      hiddenElements.push(element)
      observer.observe(element)
    }

    // Find in page and printing must see everything.
    const showAll = () => {
      for (const element of hiddenElements) element.setAttribute("data-reveal", "shown")
    }
    window.addEventListener("beforeprint", showAll)

    return () => {
      observer.disconnect()
      window.removeEventListener("beforeprint", showAll)
      showAll()
    }
  }, [])

  return null
}
