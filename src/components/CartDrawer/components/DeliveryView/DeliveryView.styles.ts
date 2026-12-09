import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Choose Delivery Date".
 * Keys without a suffix are mobile (base). Keys ending in "Desktop" hold the `lg:` overrides.
 * The fields use the ui variants: Label "field", Button "field", Select "underline-lg" /
 * "flat" / "highlight", Popover "flat", Input "underline-lg".
 */
export const styles = defineStyles({
  // Same as the cart title (Figma: Montserrat bold 24/32, uppercase).
  title: "mt-2 text-2xl leading-8 font-bold text-foreground uppercase",
  // Mobile: the fields fill the panel and the button sits at the bottom.
  body: "flex flex-1 flex-col gap-6 overflow-y-auto px-4",
  // Desktop: the button sits right under the fields (Figma 1440).
  bodyDesktop: "lg:flex-none lg:px-5",
  footer: "px-4 pt-6 pb-4",
  footerDesktop: "lg:px-5",
  button: "w-full",

  field: "flex flex-col gap-1.5",
  // A field that shows up after the one above it is filled: it fades in and rises a little.
  fieldEnter:
    "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-2",
  timeValue: "flex items-center gap-3",
  timeIcon: "size-5 shrink-0 text-primary",
  fieldIcon: "size-5 shrink-0 text-foreground",
  calendar: "p-3 [--cell-size:--spacing(8)]",
  hint: "mt-0.5 text-xs leading-5 text-foreground/80",
  // Same look as the note error (NoteField).
  error: "mt-1 text-xs text-destructive",
})
