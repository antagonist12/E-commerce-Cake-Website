"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

import { COMING_SOON_PATHS } from "@/config/site"

import { saveLastPage } from "./lastPage"

/**
 * Remembers the last real page for the Coming soon BACK button. It lives in the layout, which
 * stays mounted: a page template would not re-run when a cached page is shown again.
 */
export function LastPageTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (COMING_SOON_PATHS.includes(pathname)) return
    // The query is read here, not with useSearchParams, which would need a Suspense boundary.
    saveLastPage(pathname + window.location.search)
  }, [pathname])

  return null
}
