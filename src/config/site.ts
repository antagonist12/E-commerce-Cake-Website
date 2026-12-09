/**
 * Site-wide content for the Navbar (and its mobile menu) and Footer.
 * Page-specific content lives in that page's screen file.
 */

export type NavLink = {
  label: string
  href: string
}

export type FooterLink = NavLink & {
  /** Small muted prefix shown before the link, e.g. "WA." or "E.". */
  prefix?: string
}

export type FooterColumn = {
  heading: string
  links: FooterLink[]
}

/** Navbar links left of the separator dot (Figma: SHOP, GROUP ORDER, FAQ). */
export const NAV_LINKS: NavLink[] = [
  { label: "Shop", href: "/shop" },
  { label: "Group Order", href: "/group-order" }, // "Coming soon" page
  { label: "FAQ", href: "/faq" }, // "Coming soon" page
]

/** Navbar link right of the cart (Figma: ACCOUNT). */
/** Goes to Login (Register is linked from there). */
export const ACCOUNT_LINK: NavLink = { label: "Account", href: "/login" }

/** In the signed-in account menu. A "Coming soon" page for now. */
export const PROFILE_LINK: NavLink = { label: "Edit profile", href: "/profile" }

/** Pages that only show "Coming soon". Their BACK button skips them (see LastPageTracker). */
export const COMING_SOON_PATHS = [
  "/group-order",
  "/faq",
  "/forgot-password",
  "/terms",
  "/privacy",
  PROFILE_LINK.href,
]

/** Footer content, copied from Figma. Labels are written as designed, so no text-transform. */
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Union Bakery",
    links: [
      { label: "SHOP", href: "/shop" },
      { label: "GROUP ORDER", href: "/group-order" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    heading: "Get in Touch",
    links: [
      { prefix: "WA.", label: "(+62)882 1157 3980", href: "tel:+6288211573980" },
      { prefix: "E.", label: "BAKERY@UNIONJKT.COM", href: "mailto:bakery@unionjkt.com" },
    ],
  },
  {
    heading: "Connect With Us",
    links: [
      { label: "@UNIONJKT", href: "#" },
      { label: "@UNION.SBY", href: "#" },
      { label: "WhatsApp", href: "#" },
    ],
  },
  {
    heading: "Links",
    links: [
      { label: "TERMS OF SERVICE", href: "/terms" },
      { label: "PRIVACY POLICY", href: "/privacy" },
    ],
  },
]

export const getCopyrightText = (year: number) =>
  `© ${year} The Union Group. All rights reserved. Site by Antikode.`
