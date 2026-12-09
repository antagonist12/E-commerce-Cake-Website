import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Default: Figma Home card; `compactOnMobile`: Figma Shop mobile card below `lg`. The border is
 * not in Figma (DESIGN.md "Home page"); h-full lines up the bottom borders in a row.
 */
export const styles = defineStyles({
  root: cva(
    "group flex h-full flex-col rounded-none border border-transparent bg-card shadow-card transition-[box-shadow,translate] duration-200 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:hover:-translate-y-0.5",
    {
      variants: {
        compactOnMobile: {
          true: "gap-2 p-2 lg:gap-4 lg:p-3",
          false: "gap-4 p-3",
        },
      },
    }
  ),
  // Fade in after the skeleton; `backwards` keeps the card hidden during its stagger delay.
  enter:
    "motion-safe:animate-in motion-safe:duration-200 motion-safe:fill-mode-backwards motion-safe:fade-in",
  imageWrapper: "relative aspect-square w-full overflow-hidden",
  // Slow zoom on hover / keyboard focus; the frame stays put (overflow-hidden).
  image:
    "object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105",
  // Flush in the corner: Figma's sticking-out badge would cross the card border.
  badge:
    "absolute top-0 right-0 bg-primary px-2 py-1.5 text-xs leading-3 font-medium text-primary-foreground uppercase",
  info: "flex items-baseline justify-between gap-4",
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
  note: "mt-0.5 font-note text-xs text-foreground/70 italic lg:text-base lg:leading-6",

  // ── Loading skeleton (ProductCardSkeleton) ────────────────────────────────────────────
  skeletonRoot: "relative",
  skeletonBlock: "absolute inset-0 rounded-none",
})
