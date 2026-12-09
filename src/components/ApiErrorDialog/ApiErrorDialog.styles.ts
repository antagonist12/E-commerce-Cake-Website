import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Not in Figma: a small centered message box for when the API fails. The shadcn AlertDialog
 * with variant "flat"; TRY AGAIN is primary, CLOSE is text.
 */
export const styles = defineStyles({
  // No visible title in the design; the title is still read by screen readers.
  title: "sr-only",
  message: "text-sm leading-5 text-foreground",
})
