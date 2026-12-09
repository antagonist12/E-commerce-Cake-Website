import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Login/Register" and "Register". Keys without a suffix are mobile (base); "Desktop" keys hold `lg:` overrides.
 */
export const styles = defineStyles({
  // Mobile: white box, 16px padding.
  root: "rounded-2xl bg-card p-4 text-card-foreground",
  // Desktop: 32px padding.
  rootDesktop: "lg:p-8",
  // Figma: Montserrat Bold 20/28, uppercase.
  title: "text-xl leading-7 font-bold uppercase",
  description: "mt-1 text-xs leading-5 text-foreground/70",
  body: "mt-6",
})
