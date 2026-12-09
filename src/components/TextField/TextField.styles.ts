import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Login/Register" and "Register". Same on every size, so no "Desktop" keys.
 * Label: Label "field-sm"; text box: Input "underline"; the eye: Button "text".
 */
export const styles = defineStyles({
  root: "flex flex-col",
  inputWrapper: "relative",
  // Room on the right for the eye button.
  inputWithButton: "pr-12",
  eyeSlot: "absolute top-1/2 right-4 flex -translate-y-1/2",
  eyeButton: "text-foreground",
  eyeIcon: "size-4",
  hint: "mt-2 text-xs leading-5 text-foreground/80",
  // Same look as the note error (NoteField).
  error: "mt-1 text-xs text-destructive",
})
