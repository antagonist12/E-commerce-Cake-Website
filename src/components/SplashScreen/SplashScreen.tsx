"use client"

import { useEffect, useLayoutEffect, useState } from "react"

import { cn } from "@/lib/utils"

import { styles } from "./SplashScreen.styles"

const SEEN_KEY = "union-splash-seen"
const LOGO_SRC = "/images/logo-union-bakery-white.svg"
/** The fill takes at least this long (ms) so it can be seen, even when everything is ready. */
const MIN_MS = 1200
/** Never wait longer than this (ms) for the page to be ready. */
const MAX_MS = 3000
const FINISH_MS = 300
const FADE_MS = 500

/**
 * Runs before the first paint (in the server HTML), so a seen splash never flashes. `active`: the
 * splash is showing (the hero headline waits); `seen`: it is not shown (this session, or done).
 */
const MARK_SEEN_SCRIPT = `try{document.documentElement.dataset.splash=sessionStorage.getItem("${SEEN_KEY}")?"seen":"active"}catch(e){document.documentElement.dataset.splash="active"}`

type Phase = "filling" | "finishing" | "leaving" | "gone"

/**
 * The opening screen: black, the logo fills in white while the page loads (fonts and images),
 * then the screen fades out and the Home page shows. Once per browser session (sessionStorage),
 * and only where it is rendered (the Home page). With reduced motion there is no fill: the
 * screen just fades away when the page is ready. Without JavaScript it is hidden (see <noscript>).
 */
export function SplashScreen() {
  const [phase, setPhase] = useState<Phase>("filling")

  // Seen already (a client-side visit, or the script has not run): leave before the first paint.
  useLayoutEffect(() => {
    let seen = false
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) !== null
    } catch {
      // Storage blocked: show it every time.
    }
    // No mark on <html>: the script did not run, so the visit began on another page and this
    // is a client-side move to Home: no splash.
    const noMark = document.documentElement.dataset.splash === undefined
    // The server cannot know this, so the state can only be set here (before the first paint).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (seen || noMark) setPhase("gone")
  }, [])

  // The page does not scroll under the screen.
  useEffect(() => {
    if (phase === "gone") return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [phase])

  useEffect(() => {
    if (phase !== "filling") return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const started = performance.now()
    let cancelled = false

    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve()
      else window.addEventListener("load", () => resolve(), { once: true })
    })
    const ready = Promise.all([loaded, document.fonts.ready])
    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, MAX_MS))

    Promise.race([ready, timeout]).then(() => {
      const wait = reduced ? 0 : Math.max(0, MIN_MS - (performance.now() - started))
      window.setTimeout(() => {
        if (cancelled) return
        try {
          window.sessionStorage.setItem(SEEN_KEY, "1")
        } catch {
          // Storage blocked: fine.
        }
        if (reduced) {
          setPhase("leaving")
          return
        }
        setPhase("finishing")
      }, wait)
    })

    return () => {
      cancelled = true
    }
  }, [phase])

  useEffect(() => {
    if (phase === "finishing") {
      const id = window.setTimeout(() => setPhase("leaving"), FINISH_MS)
      return () => window.clearTimeout(id)
    }
    if (phase === "leaving") {
      const id = window.setTimeout(() => setPhase("gone"), FADE_MS)
      return () => window.clearTimeout(id)
    }
  }, [phase])

  // The hero headline starts when the screen starts to fade (or at once if it is not shown).
  useEffect(() => {
    if (phase === "leaving" || phase === "gone") document.documentElement.dataset.splash = "seen"
  }, [phase])

  if (phase === "gone") return null

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: MARK_SEEN_SCRIPT }} />
      <noscript>
        <style>{`.splash-root{display:none!important}`}</style>
      </noscript>
      <div
        role="status"
        aria-label="Loading Union Bakery"
        className={cn("splash-root", styles.root, phase === "leaving" && styles.leaving)}
      >
        <div className={styles.logo}>
          {/* eslint-disable-next-line @next/next/no-img-element -- an SVG; there is nothing to optimize */}
          <img src={LOGO_SRC} alt="" className={styles.logoBase} />
          {/* eslint-disable-next-line @next/next/no-img-element -- same */}
          <img
            src={LOGO_SRC}
            alt=""
            className={cn(styles.logoFill, phase === "filling" ? styles.filling : styles.finishing)}
          />
        </div>
      </div>
    </>
  )
}
