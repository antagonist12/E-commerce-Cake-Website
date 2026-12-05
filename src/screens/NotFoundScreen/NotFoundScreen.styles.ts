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
  // Same as the Shop title: 22/28 mobile, 30/40 desktop, bold, uppercase.
  title: "text-[22px] leading-7 font-bold uppercase",
  titleDesktop: "lg:text-3xl lg:leading-10",
  message: "max-w-md text-sm text-foreground/70",
  // 8px more space above the button than between title and message.
  button: "mt-2",
})
