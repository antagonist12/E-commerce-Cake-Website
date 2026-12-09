import { defineStyles } from "@/lib/utils/defineStyles"

/* The order summary on the delivery view (not in Figma). Same type as the cart lines. */
export const styles = defineStyles({
  // A dashed box, like the lines in the cart panel.
  root: "flex flex-col gap-3 rounded-2xl border border-dashed border-option-border p-4",
  title: "text-sm font-semibold text-foreground/70 uppercase",
  // Many lines scroll inside the box instead of pushing the fields away.
  lines: "flex max-h-40 flex-col divide-y divide-dashed divide-option-border overflow-y-auto",
  line: "flex items-baseline justify-between gap-3 py-2 first:pt-0 last:pb-0",
  lineText: "min-w-0",
  lineName: "text-sm leading-5 font-semibold uppercase",
  lineQuantity: "font-display text-base font-normal normal-case",
  lineDetails: "text-xs text-foreground/70",
  linePrice: "shrink-0 font-display text-base text-price",
  subtotal: "flex items-baseline justify-between border-t border-foreground pt-3",
  subtotalLabel: "text-sm text-foreground/70 uppercase",
  subtotalValue: "font-display text-2xl text-price tabular-nums",
  when: "text-xs leading-5 text-foreground/80 [&_strong]:font-semibold",
})
