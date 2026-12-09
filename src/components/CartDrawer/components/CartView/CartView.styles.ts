import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Add to Cart". Same on every screen size. */
export const styles = defineStyles({
  // ── Header ────────────────────────────────────────────────────────────────────────────
  titleRow: "flex items-center justify-between",
  // Figma: Montserrat bold 24/32, uppercase.
  title: "text-2xl leading-8 font-bold text-foreground uppercase",
  closeIcon: "size-6 stroke-[1.5]",
  // Figma: EB Garamond italic 14 at 50%.
  priceNote: "font-note text-sm text-foreground/70 italic",

  // ── Lines ─────────────────────────────────────────────────────────────────────────────
  // Dashed line between items, as in Figma.
  lines: "flex flex-col divide-y divide-dashed divide-option-border",
  // ── Empty cart (not in Figma) ─────────────────────────────────────────────────────────
  // Centered in the panel body: small outline icon, a bold uppercase title, one line of text.
  empty: "flex h-full flex-col items-center justify-center gap-2 py-16 text-center",
  // Light enough to stay a picture, not a button; the dark mode green is set in globals.css.
  emptyIllustration: "mb-2 size-24 text-primary",
  emptyEnter: "motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in",
  emptyButton: "mt-4",
  // "Loading your cart..." spinner (same spot as the empty-cart icon, smaller, turning).
  updatingIcon: "size-8 animate-spin text-foreground/50",
  emptyTitle: "text-base leading-6 font-semibold uppercase",
  emptyText: "text-sm text-foreground/70",

  // ── Subtotal bar ──────────────────────────────────────────────────────────────────────
  // Figma: white bar with a dark line on top, at the bottom of the panel.
  footer: "border-t border-foreground bg-background px-4 pt-6 pb-4",
  subtotalRow: "flex items-baseline justify-between px-3 pb-5",
  subtotalLabel: "text-sm text-foreground/70 uppercase",
  // tabular-nums: the digits keep their width while the number counts.
  subtotalValue: "font-display text-2xl text-price tabular-nums",
  // Figma: full-width army green button, 48px tall (Button primary, cta-lg).
  button: "w-full",
})
