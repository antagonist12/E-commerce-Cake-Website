import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Product Detail" quantity bar and "Edit Cart". Same on every screen size. */
export const styles = defineStyles({
  root: "flex items-center gap-4",
  // The circles are Button variant "quantity", size "icon-round".
  icon: "size-5 stroke-[1.5]",
  value: "w-6 text-center font-display text-xl",
})
