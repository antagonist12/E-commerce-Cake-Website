import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Choose Delivery Date". No suffix = mobile; "Desktop" keys hold `lg:` overrides.
 * The fields use ui variants (Label "field", Button "field", Select "underline-lg"/"flat"/
 * "highlight", Popover "flat", Input "underline-lg").
 */
export const styles = defineStyles({
  // Same as the cart title (Figma: Montserrat bold 24/32, uppercase).
  title: "mt-2 text-2xl leading-8 font-bold text-foreground uppercase",
  // Mobile: the fields fill the panel and the button sits at the bottom.
  // pb-1: room for the focus ring of the last field, which the scrolling body would cut off.
  body: "flex flex-1 flex-col gap-6 overflow-y-auto px-4 pb-1",
  // Desktop: the button sits right under the fields (Figma 1440).
  bodyDesktop: "lg:flex-none lg:px-5",
  footer: "px-4 pt-6 pb-4",
  footerDesktop: "lg:px-5",
  button: "w-full",

  field: "flex flex-col gap-1.5",
  // A field that appears once the one above is filled: fades in and rises a little.
  fieldEnter:
    "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-2",
  timeValue: "flex items-center gap-3",
  timeIcon: "size-5 shrink-0 text-primary",
  fieldIcon: "size-5 shrink-0 text-foreground",
  calendar: "p-3 [--cell-size:--spacing(8)]",
  hint: "mt-0.5 text-xs leading-5 text-foreground/80",
  // The textarea is Textarea "note" (room for the counter); no resize handle, like the fields above.
  addressWrapper: "relative",
  addressBox: "min-h-24 resize-none",
  // Same corner counter as NoteField.
  addressCounter:
    "pointer-events-none absolute right-3 bottom-2 text-xs text-foreground/70 tabular-nums",
  // Same look as the note error (NoteField).
  error: "mt-1 text-xs text-destructive",
})
