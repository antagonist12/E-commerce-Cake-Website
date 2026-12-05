"use client"

import { useSyncExternalStore } from "react"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const ICON_ENTER =
  "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:spin-in-90"

type ThemeToggleProps = {
  /** Size of the icon, from the navbar styles. */
  iconClassName?: string
}

/**
 * Light/dark switch in the navbar (not in Figma). Shows a sun in light mode and a moon in dark
 * mode; a click switches to the other one.
 *
 * The saved theme is only known in the browser, so the server can't know which icon to draw.
 * Until the page runs in the browser the button keeps its size but shows no icon, so the server
 * HTML and the first browser render match (no hydration mismatch) and the bar never jumps.
 */
export function ThemeToggle({ iconClassName }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const isInBrowser = useIsInBrowser()

  const isDark = resolvedTheme === "dark"
  const label = isDark ? "Switch to light mode" : "Switch to dark mode"

  if (!isInBrowser) {
    return (
      <Button variant="text" size="icon-xs" aria-hidden tabIndex={-1} disabled>
        <span className={cn("block", iconClassName)} />
      </Button>
    )
  }

  return (
    <Button
      variant="text"
      size="icon-xs"
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {/* A different icon remounts, so it turns and fades in on every switch. */}
      {isDark ? (
        <MoonIcon aria-hidden className={cn(ICON_ENTER, iconClassName)} />
      ) : (
        <SunIcon aria-hidden className={cn(ICON_ENTER, iconClassName)} />
      )}
    </Button>
  )
}

/** Nothing to subscribe to: whether we are in the browser never changes after the first render. */
function subscribe() {
  return () => {}
}

/**
 * False on the server and during hydration, true afterwards. `useSyncExternalStore` gives the
 * server value during hydration, so no effect + state is needed for this.
 */
function useIsInBrowser() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
