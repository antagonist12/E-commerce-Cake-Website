import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Add to Cart". Same on every screen size. */
export const styles = defineStyles({
  // Header
  titleRow: "flex items-center justify-between",
  // Figma: Montserrat bold 24/32, uppercase.
  title: "text-2xl leading-8 font-bold text-foreground uppercase",
  closeIcon: "size-6 stroke-[1.5]",
  // Figma: EB Garamond italic 14 at 50%.
  priceNote: "font-note text-sm text-foreground/70 italic",

  // Lines: dashed divider between items (Figma)
  lines: "flex flex-col divide-y divide-dashed divide-option-border",
  // Empty cart (not in Figma): centered cake, bold title, one line of text
  empty: "flex min-h-full flex-col items-center justify-center gap-2 py-8 text-center",
  // Stays a picture, not a button; the dark mode green is in globals.css.
  emptyIllustration: "relative size-36 text-primary",
  // A soft green disc behind the cake, a dashed ring and a few bubbles.
  emptyStage: "relative mb-4 flex size-48 shrink-0 items-center justify-center",
  emptyDisc: "absolute inset-0 rounded-full bg-primary/10",
  emptyRing: "absolute -inset-4 rounded-full border border-dashed border-primary/25",
  emptyDotGreen: "absolute rounded-full bg-primary/40 motion-safe:animate-bubble",
  emptyDotRed: "absolute rounded-full bg-cart-badge/50 motion-safe:animate-bubble",
  emptyEnter: "motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in",
  emptyButton: "mt-4",
  emptyFloat: "motion-safe:animate-cake-float",
  emptyFlame: "origin-bottom [transform-box:fill-box] motion-safe:animate-flame",
  // Each sparkle comes and goes (twinkle); position, size and timing are in CartView.
  emptySparkle: "absolute text-primary/60 motion-safe:animate-twinkle",
  // Best sellers: three cakes under SHOP NOW.
  suggestions: "mt-8 w-full text-left",
  suggestionsTitle: "mb-3 px-1 text-xs font-bold tracking-wider text-foreground/60 uppercase",
  suggestionsList: "flex flex-col gap-2",
  suggestion:
    "flex items-center gap-3 rounded-2xl bg-card p-2 pr-4 shadow-card transition-shadow hover:shadow-card-hover",
  suggestionThumb: "relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted",
  suggestionImage: "object-cover",
  suggestionName: "min-w-0 flex-1 truncate text-sm font-semibold",
  suggestionPrice: "font-display text-lg text-price tabular-nums",
  // "Loading your cart..." spinner (same spot as the cake, smaller).
  updatingIcon: "size-8 animate-spin text-foreground/50",
  emptyTitle: "text-base leading-6 font-semibold uppercase",
  emptyText: "text-sm text-foreground/70",

  // Subtotal bar: white, dark line on top, bottom of the panel (Figma)
  footer: "border-t border-foreground bg-background px-4 pt-6 pb-4",
  subtotalRow: "flex items-baseline justify-between px-3 pb-5",
  subtotalLabel: "text-sm text-foreground/70 uppercase",
  // tabular-nums: digits keep their width while the number counts.
  subtotalValue: "font-display text-2xl text-price tabular-nums",
  // Figma: full-width army green button, 48px tall (Button primary, cta-lg).
  button: "w-full",
})
