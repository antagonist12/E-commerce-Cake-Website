import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Keys without a suffix are the mobile (base) styles. Keys ending in "Desktop" hold the `lg:`
 * overrides. The component joins them with cn(base, desktop).
 */
export const styles = defineStyles({
  // --ring white: focus rings must show on the green (or photo) bar.
  root: cva(
    "z-20 w-full text-primary-foreground transition-colors duration-300 [--ring:var(--primary-foreground)]",
    {
      variants: {
        // overlay: fixed on top of the hero (Home). inline: sticky and takes up its own space.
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

  // Figma "Mobile/header": 64px tall, padding 14px 16px.
  inner: "mx-auto flex h-16 max-w-page items-center justify-between px-4 py-3.5",
  // Figma "MASTER NAVBAR": 72px tall, padding 12px 40px.
  innerDesktop: "lg:h-18 lg:px-10 lg:py-3",

  logoLink: "shrink-0",
  logo: "h-9 w-auto",
  logoDesktop: "lg:h-12",

  menu: "flex items-center gap-4",
  menuDesktop: "lg:gap-6",

  // Show or hide an item per screen size.
  desktopOnly: "hidden lg:block",
  mobileOnly: "flex lg:hidden",

  // ── Desktop links (SHOP, GROUP ORDER, FAQ • CART, ACCOUNT) ─────────────────────────────
  desktopLink: "text-xs font-bold uppercase transition-opacity hover:opacity-80",
  separator: "text-xs font-bold",

  // ── Account (not in Figma) ────────────────────────────────────────────────────────────
  // ACCOUNT while the saved login is checked: hidden, but keeps its space.
  accountPlaceholder: "invisible",
  // Logged in: the first name with a small arrow; opens the menu with LOGOUT (DropdownMenu
  // "flat"). Same size as the other links (Button text, inline).
  accountTrigger: "gap-1 text-xs",
  accountChevron: "size-3.5",
  // The full name (displayName) can be long: cut with "…" after 160px.
  accountName: "max-w-40 truncate",

  // ── Mobile menu (hamburger + side panel) ──────────────────────────────────────────────
  // Figma "Mobile/header" shows a 24px hamburger icon next to CART.
  mobileMenuIcon: "size-6",
  // No open-menu frame in Figma: a green side panel that matches the navbar.
  mobileMenuPanel:
    "w-full border-none bg-primary px-4 pt-20 text-primary-foreground [--ring:var(--primary-foreground)] sm:max-w-sm",
  mobileMenuTitle: "sr-only",
  mobileMenuLinks: "flex flex-col gap-6",
  mobileMenuLink: "text-base font-bold uppercase transition-opacity hover:opacity-80",
  // Logged in: the name, then LOGOUT under it, below a thin line after the links.
  mobileAccount: "mt-6 flex flex-col items-start gap-3 border-t border-primary-foreground/20 pt-6",
  mobileAccountName: "text-base font-bold uppercase",
  mobileLogout: "text-sm",

  // ── Logo-only header (Login, Register) ────────────────────────────────────────────────
  logoHeader: "flex justify-center px-4 pt-6",
  logoHeaderDesktop: "lg:pt-5",
  // The white logo file used as a mask, filled with the primary green (a lighter green in dark
  // mode, to stay readable on the dark page). Same size as the navbar logo.
  logoMark:
    "block aspect-[136/48] h-9 bg-primary mask-[url(/images/logo-union-bakery-white.svg)] mask-contain mask-center mask-no-repeat transition-opacity hover:opacity-80 dark:bg-(--army-green-light)",
  logoMarkDesktop: "lg:h-12",

  // ── Light/dark switch (not in Figma) ─────────────────────────────────────────────────
  themeItem: "flex",
  themeIcon: "size-5",
})
