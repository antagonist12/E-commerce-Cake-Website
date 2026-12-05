import { cva } from "class-variance-authority"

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
  // Not in Figma: the API's message just above REGISTER (e.g. "Something went wrong"). Same red as the
  // field errors.
  formError: "text-xs text-destructive",
  // Password checklist (not in Figma, Adit's request): one line per rule with a small icon in
  // front, no bullets. Grey until something is typed, then green (met) or red (not met).
  passwordRules: "flex list-none flex-col gap-0.5",
  passwordRule: cva("flex items-center gap-1", {
    variants: {
      state: {
        empty: "",
        met: "text-primary",
        notMet: "text-destructive",
      },
    },
  }),
  // 14px, lined up with the 12px text.
  passwordRuleIcon: "size-3.5 shrink-0",
  srOnly: "sr-only",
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
