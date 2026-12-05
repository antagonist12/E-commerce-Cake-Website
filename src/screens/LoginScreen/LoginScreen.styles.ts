import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Login/Register": desktop 1440, mobile 360.
 * Keys without a suffix are mobile (base); "Desktop" keys hold the `lg:` overrides.
 */
export const styles = defineStyles({
  // Mobile: boxes stacked full width with 16px on the sides.
  root: "mx-auto flex w-full flex-col gap-4 px-4 py-6",
  // Desktop: one 632px column in the middle, 20px between the boxes.
  rootDesktop: "lg:max-w-[632px] lg:gap-5 lg:px-0 lg:pt-6 lg:pb-20",

  form: "flex flex-col gap-4",
  // Row under the password: the API's message (not in Figma, e.g. "Invalid E-mail or Password")
  // on the left, FORGOT PASSWORD on the right. Lined up on the text baseline; a long message
  // wraps on the left and the link stays on the right.
  passwordFooter: "flex items-baseline gap-4",
  // Same red as the field errors.
  formError: "min-w-0 flex-1 text-xs text-destructive",
  // Figma: small bold uppercase link on the right, above LOGIN.
  // ml-auto keeps it on the right when there is no message.
  forgotLink:
    "ml-auto shrink-0 text-[10px] font-bold uppercase transition-opacity hover:opacity-70 lg:text-xs",
  // LOGIN and REGISTER: full-width army green, 40px, bold 12 uppercase (Button primary,
  // cta-sm). LOGIN is full width already as a column item in the form.
  registerButton: "w-full",
})
