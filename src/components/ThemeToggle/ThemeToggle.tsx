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
  /** Extra classes for the button itself (the navbar makes it a 40px target). */
  buttonClassName?: string
}

/**
 * Light/dark switch in the navbar (not in Figma): a sun in light mode, a moon in dark.
 *
 * The saved theme is only known in the browser, so until then the button keeps its size with no
 * icon: server and first browser render match, and the bar never jumps.
 */
export function ThemeToggle({ iconClassName, buttonClassName }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const isInBrowser = useIsInBrowser()

  const isDark = resolvedTheme === "dark"
  const label = isDark ? "Switch to light mode" : "Switch to dark mode"

  if (!isInBrowser) {
    return (
      <Button
        variant="text"
        size="icon-xs"
        aria-hidden
        tabIndex={-1}
        disabled
        className={buttonClassName}
      >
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
      className={buttonClassName}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {/* A new icon remounts, so it turns and fades in on every switch. */}
      {isDark ? (
        <MoonIcon aria-hidden className={cn(ICON_ENTER, iconClassName)} />
      ) : (
        <SunIcon aria-hidden className={cn(ICON_ENTER, iconClassName)} />
      )}
    </Button>
  )
}

/** Nothing to subscribe to: being in the browser never changes. */
function subscribe() {
  return () => {}
}

/** False on the server and during hydration, true afterwards (no effect + state needed). */
function useIsInBrowser() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
