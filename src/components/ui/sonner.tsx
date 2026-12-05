"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Union Bakery change (not from shadcn): the site has one light look and no theme switcher, so
// the `next-themes` lookup was taken out and the theme is fixed to "light". The colors, square
// corners, no shadow and the button look follow the design: white box with a dark 1px line,
// Montserrat, and an army green action button like the site's primary button. The toast sits at
// the top, just under the navbar (64px mobile, 72px desktop, plus 16px). See docs/DESIGN.md
// "Changes to shadcn components".
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-center"
      offset={88}
      mobileOffset={80}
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
