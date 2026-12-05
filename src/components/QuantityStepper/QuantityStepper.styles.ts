import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Product Detail" quantity bar and "Edit Cart". Same on every screen size. */
export const styles = defineStyles({
  // The stepper with its error line under it.
  root: "flex flex-col items-start gap-1",
  row: "flex items-center gap-4",
  // The circles are Button variant "quantity", size "icon-round".
  icon: "size-5 stroke-[1.5]",
  // The number, now typeable: same look as before (Rozha One 20, centered), no box. The width
  // follows the number of digits (set in the component); a focus ring only for keyboard users.
  value:
    "rounded-none border-0 bg-transparent p-0 text-center font-display text-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
  // Not in Figma: same red small text as the other field errors.
  error: "text-xs text-destructive",
})
