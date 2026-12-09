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

// Union Bakery change: follows the light/dark switch; rounded (16px), borderless, soft shadow,
// Montserrat, army green action button, under the navbar. See DESIGN.md "Changes to shadcn components".

/** How long a toast stays (ms). Sonner pauses it on hover or a hidden tab. */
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
          "--normal-border": "transparent",
          "--border-radius": "16px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          // `!`: Sonner's own styles are more specific, so these need to be important.
          toast: "cn-toast font-sans text-sm! font-medium shadow-card-hover!",
          actionButton:
            "h-8! rounded-xl! bg-primary! px-4! text-xs! font-bold! text-primary-foreground! uppercase hover:bg-primary/90!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
