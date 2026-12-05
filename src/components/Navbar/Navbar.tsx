"use client"

import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { ChevronDownIcon, MenuIcon } from "lucide-react"
import { toast } from "sonner"

import { ThemeToggle } from "@/components/ThemeToggle/ThemeToggle"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ACCOUNT_LINK, NAV_LINKS } from "@/config/site"
import type { Customer } from "@/lib/auth/auth.types"
import { cn } from "@/lib/utils"
import { useAuth } from "@/providers/AuthProvider/AuthProvider"
import { useCart } from "@/providers/CartProvider/CartProvider"

import { styles } from "./Navbar.styles"
import { useIsScrolledPast } from "./Navbar.utils"

/** Pages where the navbar starts transparent on top of a full-width hero image. */
const TRANSPARENT_NAVBAR_PATHS = ["/"]

/** Pages that show only the logo instead of the full navbar (Figma "Login/Register", "Register"). */
const LOGO_ONLY_PATHS = ["/login", "/register"]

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
 *
 * Login and Register show only the logo, centred, as in Figma.
 *
 * ACCOUNT links to /login. Once logged in it shows the customer's name (displayName) instead,
 * which opens a small menu with LOGOUT (on mobile: the name and LOGOUT inside the menu panel).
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

/** Reads the current page to decide which header to show and if it starts transparent. */
function NavbarForCurrentPage() {
  const pathname = usePathname()
  if (LOGO_ONLY_PATHS.includes(pathname)) return <LogoHeader />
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
            <Button variant="text" size="inline" onClick={openCart}>
              Cart
            </Button>
          </li>

          <li className={styles.desktopOnly}>
            <AccountMenu />
          </li>

          {/* Light/dark switch: after ACCOUNT on desktop, before the menu button on mobile. */}
          <li className={styles.themeItem}>
            <ThemeToggle iconClassName={styles.themeIcon} />
          </li>

          <li className={styles.mobileOnly}>
            <MobileMenu />
          </li>
        </ul>
      </nav>
    </header>
  )
}

/**
 * Desktop ACCOUNT spot.
 * - While the saved login is being checked: ACCOUNT, invisible but taking its space, so the bar
 *   does not jump and never flashes ACCOUNT before the name appears.
 * - Logged out: ACCOUNT, a link to /login.
 * - Logged in: the customer's name (displayName); clicking it (or Enter/Space) opens a menu with
 *   LOGOUT. Esc closes it. The menu is shadcn DropdownMenu, so the keyboard works out of the box.
 */
function AccountMenu() {
  const { customer, isLoading } = useAuth()
  const logOut = useLogOutWithMessage()

  if (isLoading) {
    return (
      <span aria-hidden className={cn(styles.desktopLink, styles.accountPlaceholder)}>
        {ACCOUNT_LINK.label}
      </span>
    )
  }

  if (!customer) {
    return (
      <Link href={ACCOUNT_LINK.href} className={styles.desktopLink}>
        {ACCOUNT_LINK.label}
      </Link>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="text" size="inline" className={styles.accountTrigger}>
          {/* A long name is cut with "…" so the bar never wraps; the full name is in the title. */}
          <span title={getDisplayName(customer)} className={styles.accountName}>
            {getDisplayName(customer)}
          </span>
          <ChevronDownIcon aria-hidden className={styles.accountChevron} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent variant="flat" align="end" sideOffset={12}>
        <DropdownMenuItem variant="flat" onSelect={logOut}>
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * LOGOUT for both the desktop menu and the mobile menu: logs out, then shows the toast
 * "You have been logged out." (not in Figma). The visitor stays on the same page.
 *
 * The toast lives here, next to the LOGOUT buttons, not in `AuthProvider.logout()`: the provider
 * only keeps the login state (like the cart provider, which leaves its "Item added to cart"
 * toast to the product page), and a later automatic logout (e.g. an expired token) should not
 * show a message as if the visitor had clicked LOGOUT.
 */
function useLogOutWithMessage() {
  const { logout } = useAuth()

  return () => {
    logout()
    toast("You have been logged out.")
  }
}

/**
 * The name shown in the navbar: the API's `displayName` (e.g. "John Doe"), else first and last
 * name, else "Account".
 */
function getDisplayName(customer: Customer) {
  const fullName = `${customer.firstName} ${customer.lastName}`.trim()
  return customer.displayName.trim() || fullName || ACCOUNT_LINK.label
}

/**
 * Hamburger button for small screens. Opens a side panel with the navbar links. Logged out it
 * ends with ACCOUNT; logged in it ends with the customer's name and LOGOUT under it. While the
 * saved login is still being checked, neither is shown.
 */
function MobileMenu() {
  const { customer, isLoading } = useAuth()
  const logOut = useLogOutWithMessage()
  const links = isLoading || customer ? NAV_LINKS : [...NAV_LINKS, ACCOUNT_LINK]

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="text" size="icon-xs" aria-label="Open menu">
          <MenuIcon className={styles.mobileMenuIcon} />
        </Button>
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

          {customer && (
            <div className={styles.mobileAccount}>
              <p className={styles.mobileAccountName}>{getDisplayName(customer)}</p>
              <SheetClose asChild>
                <Button
                  variant="text"
                  size="inline"
                  onClick={logOut}
                  className={styles.mobileLogout}
                >
                  Logout
                </Button>
              </SheetClose>
            </div>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

/**
 * Header on Login and Register: only the logo, centred, in green on the page background.
 * The logo file is white, so it is used as a mask over the primary color (no extra file).
 */
function LogoHeader() {
  return (
    <header className={cn(styles.logoHeader, styles.logoHeaderDesktop)}>
      <Link
        href="/"
        aria-label="Union Bakery home"
        className={cn(styles.logoMark, styles.logoMarkDesktop)}
      />
    </header>
  )
}
