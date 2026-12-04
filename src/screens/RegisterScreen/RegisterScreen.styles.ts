import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Register": desktop 1440, mobile 360.
 * Keys without a suffix are mobile (base); "Desktop" keys hold the `lg:` overrides.
 */
export const styles = defineStyles({
  // Same column as Login.
  root: "mx-auto flex w-full flex-col px-4 py-6",
  rootDesktop: "lg:max-w-[632px] lg:px-0 lg:pt-6 lg:pb-20",

  form: "flex flex-col gap-4",
  passwordRules: "list-inside list-disc pl-1",
  // Mobile: first and last name stacked. Desktop: side by side.
  nameRow: "flex flex-col gap-4",
  nameRowDesktop: "lg:grid lg:grid-cols-2 lg:gap-6",

  promotionsRow: "flex items-center gap-2",
  // The tick box is Checkbox variant "square" (16px, dark border).
  promotionsLabel: "cursor-pointer text-xs leading-5 font-normal",

  // REGISTER is Button primary, cta-sm, same as LOGIN.
  terms: "text-center text-xs leading-5",
  termsLink: "font-semibold underline-offset-2 hover:underline",

  // Not in Figma: "Already have an account? Log in" under the form, same look as the terms line.
  loginPrompt: "mt-4 text-center text-xs leading-5",
  loginLink: "font-semibold underline-offset-2 hover:underline",
})
