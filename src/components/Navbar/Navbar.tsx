"use client"

import { Suspense } from "react"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { MenuIcon } from "lucide-react"

import { useCart } from "@/components/CartProvider/CartProvider"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ACCOUNT_LINK, NAV_LINKS, type NavLink } from "@/config/site"
import { cn } from "@/lib/utils"

import { styles } from "./Navbar.styles"
import { useIsScrolledPast } from "./Navbar.utils"

/** Pages where the navbar starts transparent on top of a full-width hero image. */
const TRANSPARENT_NAVBAR_PATHS = ["/"]

/** How far (px) the page must be scrolled before a transparent navbar turns solid green. */
const SOLID_NAVBAR_SCROLL_THRESHOLD = 50

/**
 * Site-wide top bar. Rendered once in the root layout and always stays at the top of the screen.
 *
 * On Home it floats transparent over the hero image and turns solid green as soon as the page
 * is scrolled a little. On every other page it is solid green from the start.
 *
 * Desktop shows every link. Mobile shows only the logo, Cart and a menu button
 * (Figma "Mobile/header"); the other links move into the menu.
 */
export function Navbar() {
  // On pages whose URL has a param that is only known per request (e.g. /products/[handle]),
  // Next.js cannot read the pathname at build time and needs a Suspense fallback. The fallback
  // is the solid navbar, which is what those pages show anyway.
  return (
    <Suspense fallback={<NavbarBar startsTransparent={false} />}>
      <NavbarForCurrentPage />
    </Suspense>
  )
}

/** Reads the current page to decide if the navbar starts transparent. */
function NavbarForCurrentPage() {
  const pathname = usePathname()
  return <NavbarBar startsTransparent={TRANSPARENT_NAVBAR_PATHS.includes(pathname)} />
}

type NavbarBarProps = {
  /** True on pages with a full-width hero (Home): transparent until the page is scrolled. */
  startsTransparent: boolean
}

/** The navbar itself: logo, links, cart and the mobile menu. */
function NavbarBar({ startsTransparent }: NavbarBarProps) {
  const { openCart } = useCart()
  const isScrolled = useIsScrolledPast(SOLID_NAVBAR_SCROLL_THRESHOLD)

  const variant = startsTransparent && !isScrolled ? "transparent" : "solid"
  const position = startsTransparent ? "overlay" : "inline"

  return (
    <header className={styles.root({ variant, position })}>
      <nav className={cn(styles.inner, styles.innerDesktop)} aria-label="Main">
        <Link href="/" className={styles.logoLink} aria-label="Union Bakery home">
          <Image
            src="/images/logo-union-bakery-white.svg"
            alt="Union Bakery"
            width={136}
            height={48}
            className={cn(styles.logo, styles.logoDesktop)}
            priority
          />
        </Link>

        <ul className={cn(styles.menu, styles.menuDesktop)}>
          {NAV_LINKS.map((link) => (
            <li key={link.label} className={styles.desktopOnly}>
              <Link href={link.href} className={styles.desktopLink}>
                {link.label}
              </Link>
            </li>
          ))}

          <li aria-hidden className={cn(styles.separator, styles.desktopOnly)}>
            •
          </li>

          <li>
            {/* Opens the cart panel (same button on desktop and mobile). */}
            <button type="button" onClick={openCart} className={styles.cartButton}>
              Cart
            </button>
          </li>

          <li className={styles.desktopOnly}>
            <Link href={ACCOUNT_LINK.href} className={styles.desktopLink}>
              {ACCOUNT_LINK.label}
            </Link>
          </li>

          <li className={styles.mobileOnly}>
            <MobileMenu links={[...NAV_LINKS, ACCOUNT_LINK]} />
          </li>
        </ul>
      </nav>
    </header>
  )
}

type MobileMenuProps = {
  links: NavLink[]
}

/** Hamburger button for small screens. Opens a side panel with all the navbar links. */
function MobileMenu({ links }: MobileMenuProps) {
  return (
    <Sheet>
      <SheetTrigger className={styles.mobileMenuTrigger} aria-label="Open menu">
        <MenuIcon className={styles.mobileMenuIcon} />
      </SheetTrigger>

      <SheetContent side="right" className={styles.mobileMenuPanel}>
        <SheetTitle className={styles.mobileMenuTitle}>Menu</SheetTitle>

        <nav aria-label="Mobile">
          <ul className={styles.mobileMenuLinks}>
            {links.map((link) => (
              <li key={link.label}>
                {/* SheetClose closes the panel on click, so it is not left open after navigating. */}
                <SheetClose asChild>
                  <Link href={link.href} className={styles.mobileMenuLink}>
                    {link.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
