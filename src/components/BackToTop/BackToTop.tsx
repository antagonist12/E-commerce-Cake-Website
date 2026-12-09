"use client"

import { useEffect, useState } from "react"

import { ArrowUpIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { styles } from "./BackToTop.styles"

/** Scroll distance (px) after which the button shows. */
const SHOW_AFTER = 600

/**
 * A round "back to top" button, bottom right, shown after scrolling down; scrolls smoothly
 * (at once with reduced motion). Rendered once in the root layout. On the product page it sits
 * above the Add to Cart bar while that bar is stuck to the bottom.
 */
export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)
  // The product page's Add to Cart bar is stuck to the bottom: the button sits above it.
  const [hasStickyBar, setHasStickyBar] = useState(false)

  useEffect(() => {
    function update() {
      setIsVisible(window.scrollY > SHOW_AFTER)
      // Higher only while the bar is stuck to the bottom of the screen; past it, the button drops.
      const bar = document.querySelector("[data-sticky-bar]")?.getBoundingClientRect()
      setHasStickyBar(!!bar && bar.top < window.innerHeight && bar.bottom >= window.innerHeight - 1)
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
