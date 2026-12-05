import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Default size: Figma Home card (name 16/24, price 20, gap 16) on every screen size.
 * `compactOnMobile`: Figma Shop mobile card (name 14/16, price 16, gap 8) below `lg`,
 * back to the default size from `lg` up.
 *
 * The thin border, inner padding and hover/focus states are not in Figma; Adit asked for them
 * so the clickable area of the card is visible. Padding is the same on all four sides, and h-full
 * keeps every card in a row the same height so the bottom borders line up.
 */
export const styles = defineStyles({
  root: cva(
    "group flex h-full flex-col rounded-none border border-card-border transition-colors duration-200 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    {
      variants: {
        compactOnMobile: {
          true: "gap-2 p-2 lg:gap-4 lg:p-3",
          false: "gap-4 p-3",
        },
      },
    }
  ),
  imageWrapper: "relative aspect-square w-full",
  image: "object-cover",
  // Figma has the badge sticking out past the image with a folded corner. With the card border
  // that crossed the border line, so the badge now sits flush in the image's top-right corner.
  badge:
    "absolute top-0 right-0 bg-primary px-2 py-1.5 text-xs leading-3 font-medium text-primary-foreground uppercase",
  info: "flex items-baseline justify-between gap-4",
  // Figma: Montserrat SemiBold 600, uppercase.
  name: cva("font-semibold uppercase", {
    variants: {
      compactOnMobile: {
        true: "text-sm leading-4 lg:text-base lg:leading-6",
        false: "text-base",
      },
    },
  }),
  price: cva("font-display text-price", {
    variants: {
      compactOnMobile: {
        true: "text-base leading-4 lg:text-xl lg:leading-7",
        false: "text-xl",
      },
    },
  }),
  // Figma: EB Garamond italic at 50% black, e.g. "*Only available in Surabaya".
  note: "mt-0.5 font-note text-xs text-foreground/70 italic lg:text-base lg:leading-6",

  // ── Loading skeleton (ProductCardSkeleton) ────────────────────────────────────────────
  // Same box as `root` (border, padding, gap), as a plain block instead of a link.
  skeletonRoot: "relative",
  // One grey block over the whole card, border included (-inset-px reaches over the 1px border).
  skeletonBlock: "absolute -inset-px rounded-none",
})
