"use client"

import type { ReactNode } from "react"

import { ThemeProvider as NextThemesProvider } from "next-themes"

type ThemeProviderProps = {
  children: ReactNode
}

/**
 * Light / dark mode for the whole site, with `next-themes`:
 * - the class "dark" on <html> switches the colors (`.dark` in `app/globals.css`);
 * - the choice is saved in localStorage ("theme") and set by a small script before the page is
 *   drawn, so a dark visitor never sees a white flash;
 * - light by default, and the system setting is ignored (Adit's call): the visitor chooses with
 *   the navbar switch (`ThemeToggle`);
 * - no color transitions while switching, so everything changes at once.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  )
}
