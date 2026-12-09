"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

import { COMING_SOON_PATHS } from "@/config/site"

import { clearLastPage, saveLastPage } from "./lastPage"

/**
 * Remembers the last real page for the Coming soon BACK button. It lives in the layout, which
 * stays mounted: a page template would not re-run when a cached page is shown again.
 */
export function LastPageTracker() {
  const pathname = usePathname()
  const isFirstRender = useRef(true)

  useEffect(() => {
    const isEntryPage = isFirstRender.current
    isFirstRender.current = false

    if (COMING_SOON_PATHS.includes(pathname)) {
      // Typed in the address bar or linked from outside: the saved page is from an earlier visit.
      // A reload keeps it, so BACK still goes where the visitor was.
      const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[]
      if (isEntryPage && entry?.type === "navigate") clearLastPage()
      return
    }
    // The query is read here, not with useSearchParams, which would need a Suspense boundary.
    saveLastPage(pathname + window.location.search)
  }, [pathname])

  return null
}
