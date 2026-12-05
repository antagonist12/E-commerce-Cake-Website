import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Choose Delivery Date".
 * Keys without a suffix are mobile (base). Keys ending in "Desktop" hold the `lg:` overrides.
 * The fields use the ui variants: Label "field", Button "field", Select "underline-lg" /
 * "flat" / "highlight", Popover "flat", Input "underline-lg".
 */
export const styles = defineStyles({
  srOnly: "sr-only",
  // Mobile: the fields fill the panel and the button sits at the bottom.
  body: "flex flex-1 flex-col gap-6 overflow-y-auto px-4",
  // Desktop: the button sits right under the fields (Figma 1440).
  bodyDesktop: "lg:flex-none lg:px-5",
  footer: "px-4 pt-6 pb-4",
  footerDesktop: "lg:px-5",
  button: "w-full",

  field: "flex flex-col",
  fieldIcon: "size-5 shrink-0 text-foreground",
  calendar: "p-3 [--cell-size:--spacing(8)]",
  hint: "mt-2 text-xs leading-5 text-foreground/80",
  // Same look as the note error (NoteField).
  error: "mt-1 text-xs text-destructive",
  // A checkout error about no field, right above PROCEED TO CHECKOUT (same look as Register).
  formError: "mb-3 text-xs text-destructive",
})
