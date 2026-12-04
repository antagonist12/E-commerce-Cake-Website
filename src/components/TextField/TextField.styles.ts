import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Login/Register" and "Register". Same look on every screen size, so there are no "Desktop" keys.
 * Label is the shadcn Label variant "field-sm", the text box is Input variant "underline" and
 * the eye is Button variant "text".
 */
export const styles = defineStyles({
  root: "flex flex-col",
  inputWrapper: "relative",
  // Room on the right for the eye button.
  inputWithButton: "pr-8",
  eyeSlot: "absolute top-1/2 right-0 flex -translate-y-1/2",
  eyeButton: "text-foreground",
  eyeIcon: "size-4",
  hint: "mt-2 text-xs leading-5 text-foreground/80",
  // Same look as the note error (NoteField).
  error: "mt-1 text-xs text-destructive",
})
