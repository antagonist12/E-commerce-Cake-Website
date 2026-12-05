"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Union Bakery change (not from shadcn): the theme follows the site's light/dark switch
// (`next-themes`, light by default). The colors come from --background / --foreground, so the
// toast turns dark with the page. The colors, square
// corners, no shadow and the button look follow the design: white box with a dark 1px line,
// Montserrat, and an army green action button like the site's primary button. The toast sits at
// the top, just under the navbar (64px mobile, 72px desktop, plus 16px). See docs/DESIGN.md
// "Changes to shadcn components".

/**
 * How long every toast stays, in ms (Sonner's own default is 4000). Sonner pauses this timer
 * while the pointer is over a toast (so the visitor can read it or press VIEW CART) and while the
 * browser tab is hidden; it carries on from where it stopped afterwards.
 */
const TOAST_DURATION = 3000

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-center"
      offset={88}
      mobileOffset={80}
      duration={TOAST_DURATION}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--background)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--foreground)",
          "--border-radius": "0px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          // `!`: Sonner's own styles are more specific, so these win only when marked important.
          toast: "cn-toast font-sans text-sm! font-medium shadow-none!",
          actionButton:
            "h-8! rounded-none! bg-primary! px-4! text-xs! font-bold! text-primary-foreground! uppercase hover:bg-primary/90!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
