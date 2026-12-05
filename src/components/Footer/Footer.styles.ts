import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Keys without a suffix are the mobile (base) styles. Keys ending in "Desktop" hold the `lg:`
 * overrides. The component joins them with cn(base, desktop).
 */
export const styles = defineStyles({
  // --ring white: focus rings must show on the dark footer.
  root: "bg-footer text-footer-foreground [--ring:var(--footer-foreground)]",

  // Figma mobile: one column, padding 48px 16px, 32px between groups. Two columns from `sm`.
  columns: "mx-auto grid max-w-page grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2",
  // Figma desktop: 4 equal columns, padding 60px 40px, gap 24px.
  columnsDesktop: "lg:flex lg:gap-6 lg:px-10 lg:py-15",

  column: "flex flex-col gap-4",
  columnDesktop: "lg:flex-1",

  heading: "text-xs text-footer-muted uppercase",
  links: "flex flex-col gap-2",
  link: "block text-sm font-bold transition-opacity hover:opacity-80",
  linkPrefix: "font-normal text-footer-muted",

  bottomBar: "border-t border-footer-border",
  copyright: "mx-auto max-w-page px-4 py-4 text-xs text-footer-muted",
  copyrightDesktop: "lg:px-10",
})
