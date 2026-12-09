import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * "Not found" pages (unknown URL, unknown product). Not in Figma: spacing and title follow the
 * Shop page.
 * Keys without a suffix are mobile (base). Keys ending in "Desktop" hold the `lg:` overrides.
 */
export const styles = defineStyles({
  // Centered column. Same space before the footer as Shop; a little more on top, since the page
  // is short.
  root: "mx-auto flex w-full max-w-page flex-col items-center gap-4 px-4 pt-16 pb-12 text-center",
  rootDesktop: "lg:px-10 lg:pt-24 lg:pb-20",
  // Same as the Shop title: Rozha One, 28 mobile, 36 from 1024px.
  title: "font-display text-[28px] leading-[1.15] font-normal",
  titleDesktop: "lg:text-4xl lg:leading-[1.15]",
  message: "max-w-md text-sm text-foreground/70",
  // 8px more space above the button than between title and message.
  button: "mt-2",
})
