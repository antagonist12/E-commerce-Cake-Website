import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma: "Add Cake Wording" / "Add Greeting Card" rows on Product Detail and Edit Cart.
 * Keys without a suffix are mobile (base). Keys ending in "Desktop" hold the `lg:` overrides.
 */
export const styles = defineStyles({
  root: "py-4",
  row: "flex items-center justify-between gap-4",
  text: "flex cursor-pointer flex-col",
  textDesktop: "lg:gap-2",
  // Figma: Montserrat SemiBold 16/24, uppercase.
  label: "text-base leading-6 font-semibold uppercase",
  hint: "text-sm text-foreground/60",
  // Figma: 24px square, dark border; filled dark with a white tick when checked.
  checkbox:
    "size-6 rounded-none border-[1.5px] border-foreground data-checked:border-foreground data-checked:bg-foreground data-checked:text-background [&_svg]:size-4",
  // Figma "Edit Cart": white box with a dark 1px border under the ticked option.
  textareaWrapper: "relative mt-3",
  // Bottom padding leaves room for the counter. Over the limit, shadcn's aria-invalid styles
  // turn the border red (destructive).
  textarea:
    "min-h-16 rounded-none border-foreground bg-background px-3 pt-2.5 pb-7 text-sm aria-invalid:border-destructive",
  // Not in Figma (Adit's request): "12/50" in the bottom-right corner of the text box.
  counter: cva("pointer-events-none absolute right-3 bottom-2 text-xs tabular-nums", {
    variants: {
      overLimit: {
        true: "text-destructive",
        false: "text-foreground/60",
      },
    },
  }),
  error: "mt-1 text-xs text-destructive",
})
