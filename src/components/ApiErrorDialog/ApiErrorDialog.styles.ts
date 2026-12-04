import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Not in Figma: a small centered message box for when the API fails. The box itself is the
 * shadcn AlertDialog with variant "flat" (square, white). Buttons are the site's buttons:
 * TRY AGAIN primary, CLOSE text.
 */
export const styles = defineStyles({
  // No visible title in the design; the title is still read by screen readers.
  title: "sr-only",
  message: "text-sm leading-5 text-foreground",
})
