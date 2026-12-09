import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Login/Register". No suffix = mobile; "Desktop" keys hold the `lg:` overrides. */
export const styles = defineStyles({
  // Mobile: boxes stacked full width with 16px on the sides.
  root: "mx-auto flex w-full flex-col gap-4 px-4 py-6",
  // Desktop: one 632px column in the middle, 20px between the boxes.
  rootDesktop: "lg:max-w-[632px] lg:gap-5 lg:px-0 lg:pt-6 lg:pb-20",

  // Not in Figma: shown only when sent here from checkout.
  checkoutNote:
    "rounded-xl bg-primary/10 px-4 py-3 text-center text-sm font-medium text-foreground",

  form: "flex flex-col gap-4",
  // Under the password: the API's message on the left, FORGOT PASSWORD on the right
  // (a long message wraps on the left).
  passwordFooter: "flex items-baseline gap-4",
  // Same red as the field errors.
  formError: "min-w-0 flex-1 text-xs text-destructive",
  // Small bold uppercase link on the right (ml-auto keeps it there without a message)
  forgotLink:
    "ml-auto shrink-0 text-[10px] font-bold uppercase transition-opacity hover:opacity-70 lg:text-xs",
  // LOGIN and REGISTER: full-width army green, 40px (Button primary, cta-sm)
  registerButton: "w-full",
})
