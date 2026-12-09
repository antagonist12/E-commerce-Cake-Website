import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Product Detail" quantity bar and "Edit Cart". Same on every screen size. */
export const styles = defineStyles({
  // The stepper with its error line under it.
  root: "flex flex-col items-start gap-1",
  row: "flex items-center gap-4",
  // The circles are Button variant "quantity", size "icon-round".
  icon: "size-5 stroke-[1.5]",
  // The number can be typed, so it sits in a thin box (Rozha One 20, centered). The width follows
  // the digits (set in the component); keyboard users get a focus ring.
  value:
    "h-10 rounded-xl border border-foreground/40 bg-transparent px-2 text-center font-display text-xl outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
  // Smaller, for a cart line.
  valueCompact: "h-8 rounded-lg px-1 text-base",
  rowCompact: "gap-2",
  // Not in Figma: same red small text as the other field errors.
  error: "text-xs text-destructive",
})
