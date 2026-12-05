import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma: "Add Cake Wording" / "Add Greeting Card" rows on Product Detail and Edit Cart.
 * Keys without a suffix are mobile (base). Keys ending in "Desktop" hold the `lg:` overrides.
 */
export const styles = defineStyles({
  root: "py-4",
  row: "flex items-center justify-between gap-4",
  // Overrides the shadcn Label defaults (row, 14px medium, no line height) for a two-line label.
  text: "flex cursor-pointer flex-col items-start gap-0 text-base leading-normal font-normal",
  textDesktop: "lg:gap-2",
  // Figma: Montserrat SemiBold 16/24, uppercase.
  label: "text-base leading-6 font-semibold uppercase",
  hint: "text-sm text-foreground/70",
  // The tick box is Checkbox variant "square", size "lg" (24px, dark border, filled when checked).
  // Figma "Edit Cart": white box with a dark 1px border under the ticked option.
  textareaWrapper: "relative mt-3",
  // The text box is Textarea variant "note" (room at the bottom for the counter, red border
  // over the limit).
  // Not in Figma (Adit's request): "12/50" in the bottom-right corner of the text box.
  counter: cva("pointer-events-none absolute right-3 bottom-2 text-xs tabular-nums", {
    variants: {
      overLimit: {
        true: "text-destructive",
        false: "text-foreground/70",
      },
    },
  }),
  error: "mt-1 text-xs text-destructive",
})
