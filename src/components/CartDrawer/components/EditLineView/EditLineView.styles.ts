import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Edit Cart". Same on every screen size. */
export const styles = defineStyles({
  title: "mt-4 border-b border-divider pb-4 text-xl leading-7 font-bold text-foreground uppercase",
  // Lines between the notes (dashed) and above the quantity (solid), as in Figma.
  dashedDivider: "border-t border-dashed border-option-border",
  solidDivider: "border-t border-divider",
  quantityRow: "flex items-center justify-between py-4",
  price: "font-display text-xl text-price",
  // UPDATE sits at the bottom with no bar behind it (Button primary, cta-lg).
  footer: "px-4 pb-4",
  button: "w-full",
})
