import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Add to Cart". Same on every screen size. */
export const styles = defineStyles({
  // ── Header ────────────────────────────────────────────────────────────────────────────
  titleRow: "flex items-center justify-between",
  // Figma: Montserrat bold 24/32, uppercase.
  title: "text-2xl leading-8 font-bold text-foreground uppercase",
  closeIcon: "size-6 stroke-[1.5]",
  // Figma: EB Garamond italic 14 at 50%.
  priceNote: "font-note text-sm text-foreground/50 italic",

  // ── Lines ─────────────────────────────────────────────────────────────────────────────
  // Dashed line between items, as in Figma.
  lines: "flex flex-col divide-y divide-dashed divide-option-border",
  // Not in Figma: shown after every item is removed.
  empty: "py-8 text-sm text-foreground/70",

  // ── Subtotal bar ──────────────────────────────────────────────────────────────────────
  // Figma: white bar with a dark line on top, at the bottom of the panel.
  footer: "border-t border-foreground bg-background px-4 pt-6 pb-4",
  subtotalRow: "flex items-baseline justify-between px-3 pb-5",
  subtotalLabel: "text-sm text-foreground/70 uppercase",
  subtotalValue: "font-display text-2xl text-price",
  // Figma: full-width army green button, 48px tall (Button primary, cta-lg).
  button: "w-full",
})
