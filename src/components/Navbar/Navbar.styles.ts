import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

export const styles = defineStyles({
  // --ring white: focus rings must show on the green (or photo) bar.
  root: cva(
    "z-20 w-full text-primary-foreground transition-colors duration-300 [--ring:var(--primary-foreground)]",
    {
      variants: {
        // overlay: fixed over the hero (Home). inline: sticky, takes its own space.
        position: {
          overlay: "fixed inset-x-0 top-0",
          inline: "sticky top-0",
        },
        variant: {
          transparent: "bg-transparent",
          solid: "bg-primary",
        },
      },
    }
  ),

  inner: "mx-auto flex h-16 max-w-page items-center justify-between px-4 py-3.5",
  innerDesktop: "lg:h-18 lg:px-10 lg:py-3",

  logoLink: "shrink-0",
  logo: "h-9 w-auto",
  logoDesktop: "lg:h-12",

  menu: "flex items-center gap-4",
  menuDesktop: "lg:gap-6",

  desktopOnly: "hidden lg:block",
  mobileOnly: "flex lg:hidden",

  // Desktop links and icon buttons: icons sit in a 40px round target, negative margin keeps spacing
  iconItem: "-mx-2 flex",
  iconButton:
    "size-10 rounded-full transition-colors hover:bg-primary-foreground/10 hover:opacity-100",
  icon: "size-5",
  accountLink:
    "inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/10",
  desktopLink: "text-xs font-bold uppercase transition-opacity hover:opacity-80",
  separator: "text-xs font-bold",

  // Cart count (not in Figma): top right of the icon, so the menu does not move
  cartButton: "relative",
  cartBadge:
    "pointer-events-none absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-cart-badge px-1 text-[10px] leading-none font-bold text-white",
  cartBadgePop: "motion-safe:animate-pop",

  // Account (not in Figma)
  accountPlaceholder: "invisible",
  // Army green circle with the initials; the white ring keeps it visible on the green bar.
  avatar:
    "flex size-8 items-center justify-center rounded-full border-2 border-primary-foreground bg-primary text-xs font-bold text-primary-foreground uppercase",
  // The full name at the top of the menu (not a link), cut with "..."; full name in title.
  menuName: "max-w-56 truncate px-3.5 pt-2 pb-1 text-sm font-bold text-foreground",
  menuDivider: "mx-1 my-1 h-px bg-border",

  // Logo-only header (Login, Register)
  logoHeader: "flex justify-center px-4 pt-6",
  logoHeaderDesktop: "lg:pt-5",
  // The white logo file as a mask over the primary color (lighter in dark mode).
  logoMark:
    "block aspect-[136/48] h-9 bg-primary mask-[url(/images/logo-union-bakery-white.svg)] mask-contain mask-center mask-no-repeat transition-opacity hover:opacity-80 dark:bg-(--army-green-light)",
  logoMarkDesktop: "lg:h-12",

  // Light/dark switch (not in Figma)
  themeItem: "flex",
  themeIcon: "size-5",
})
