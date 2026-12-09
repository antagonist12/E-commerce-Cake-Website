"use client"

import { useEffect, useState } from "react"

import { ArrowUpIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { styles } from "./BackToTop.styles"

/** Scroll distance (px) after which the button shows. */
const SHOW_AFTER = 600

/**
 * A round "back to top" button, bottom right, shown after scrolling down. Rendered once in the
 * root layout. It scrolls smoothly (at once with reduced motion). On a page with a sticky bar
 * (`data-sticky-bar`, the product page) it sits higher, above that bar.
 */
export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)
  // A page with a sticky bar at the bottom (product page): the button sits above it.
  const [hasStickyBar, setHasStickyBar] = useState(false)

  useEffect(() => {
    function update() {
      setIsVisible(window.scrollY > SHOW_AFTER)
      setHasStickyBar(document.querySelector("[data-sticky-bar]") !== null)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  function scrollToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
  }

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible}
      onClick={scrollToTop}
      className={cn(
        styles.root,
        hasStickyBar ? styles.highPosition : styles.lowPosition,
        isVisible ? styles.shown : styles.hidden
      )}
    >
      <ArrowUpIcon aria-hidden className={styles.icon} />
    </button>
  )
}
