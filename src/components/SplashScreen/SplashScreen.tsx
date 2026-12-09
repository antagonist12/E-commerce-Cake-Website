"use client"

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

import { styles } from "./SplashScreen.styles"
import { SPLASH_REPLAY_KEY, SPLASH_SEEN_KEY, setSplashReplay } from "./splashReplay"

const LOGO_SRC = "/images/logo-union-bakery-white.svg"
/** The fill takes at least this long (ms), so it can be seen. */
const MIN_MS = 1200
/** Never wait longer than this (ms) for the page to be ready. */
const MAX_MS = 3000
const FINISH_MS = 300
const FADE_MS = 500

/** Runs before first paint. `active`: splash showing; `seen`: not shown. */
const MARK_SEEN_SCRIPT = `try{var s=sessionStorage;document.documentElement.dataset.splash=s.getItem("${SPLASH_SEEN_KEY}")&&!s.getItem("${SPLASH_REPLAY_KEY}")?"seen":"active"}catch(e){document.documentElement.dataset.splash="active"}`

const subscribeNever = () => () => {}

/**
 * Only in the server HTML and its hydration (so both match): React warns about a <script>
 * rendered in the browser, and it would not run. The effects below cover client-side moves.
 */
function MarkSeenScript() {
  const isBrowser = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  )
  if (isBrowser) return null
  return <script dangerouslySetInnerHTML={{ __html: MARK_SEEN_SCRIPT }} />
}

type Phase = "filling" | "finishing" | "leaving" | "gone"

/**
 * The opening screen: the logo fills in white while the page loads, then fades out.
 * Once per session on Home, and again after leaving Login or Register without logging in.
 * Reduced motion: just a fade. No JS: hidden.
 */
export function SplashScreen() {
  const [phase, setPhase] = useState<Phase>("filling")

  // Seen already, or a client-side visit: leave before the first paint.
  useLayoutEffect(() => {
    let seen = false
    let replay = false
    try {
      seen = window.sessionStorage.getItem(SPLASH_SEEN_KEY) !== null
      replay = window.sessionStorage.getItem(SPLASH_REPLAY_KEY) !== null
    } catch {
      // Storage blocked: show it every time.
    }
    // Back from Login or Register: show again (also client-side). The flag is cleared when the
    // screen is done, so a double effect run in dev is harmless.
    if (replay) {
      document.documentElement.dataset.splash = "active"
      return
    }
    // No mark on <html>: the visit began on another page, so no splash.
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
          window.sessionStorage.setItem(SPLASH_SEEN_KEY, "1")
          setSplashReplay(false)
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

  // The hero headline starts when the screen starts to fade.
  useEffect(() => {
    if (phase === "leaving" || phase === "gone") document.documentElement.dataset.splash = "seen"
  }, [phase])

  if (phase === "gone") return null

  return (
    <>
      <MarkSeenScript />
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
