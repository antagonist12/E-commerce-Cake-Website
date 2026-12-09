"use client"

import { Suspense, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { ChevronDownIcon, LogOutIcon, MenuIcon } from "lucide-react"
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

/** Pages where the navbar starts transparent over a full-width hero. */
const TRANSPARENT_NAVBAR_PATHS = ["/"]

/** Logo-only header, as in Figma "Login/Register". */
const LOGO_ONLY_PATHS = ["/login", "/register"]

const SOLID_NAVBAR_SCROLL_THRESHOLD = 50

/** The cart bubble shows "99+" above this. */
const MAX_BADGE_COUNT = 99

/** Site-wide top bar; behaviour in DESIGN.md "Home page" (Navbar behavior). */
export function Navbar() {
  // Dynamic routes (e.g. /products/[handle]) need a Suspense fallback for usePathname; the solid
  // navbar is what they show anyway.
  return (
    <Suspense fallback={<NavbarBar startsTransparent={false} />}>
      <NavbarForCurrentPage />
    </Suspense>
  )
}

function NavbarForCurrentPage() {
  const pathname = usePathname()
  if (LOGO_ONLY_PATHS.includes(pathname)) return <LogoHeader />
  return <NavbarBar startsTransparent={TRANSPARENT_NAVBAR_PATHS.includes(pathname)} />
}

type NavbarBarProps = {
  /** Transparent until the page is scrolled (Home). */
  startsTransparent: boolean
}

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
            <CartButton onOpen={openCart} />
          </li>

          <li className={styles.desktopOnly}>
            <AccountMenu />
          </li>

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

/** CART with a red bubble: the total quantity in the cart. It pops when the number changes. */
function CartButton({ onOpen }: { onOpen: () => void }) {
  const { items, isSyncing } = useCart()
  const count = items.reduce((total, line) => total + line.quantity, 0)

  // Pop only for a change after the cart is loaded (not when it first appears, not on a new page).
  const [previousCount, setPreviousCount] = useState(count)
  const [popKey, setPopKey] = useState(0)
  if (count !== previousCount) {
    setPreviousCount(count)
    if (!isSyncing) setPopKey((key) => key + 1)
  }

  return (
    <Button
      variant="text"
      size="inline"
      onClick={onOpen}
      data-cart-target
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : undefined}
      className={styles.cartButton}
    >
      Cart
      {count > 0 && (
        <span
          key={popKey}
          aria-hidden
          data-cart-badge
          className={cn(styles.cartBadge, popKey > 0 && styles.cartBadgePop)}
        >
          {count > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : count}
        </span>
      )}
    </Button>
  )
}

/** ACCOUNT link, or the customer's name with a LOGOUT menu. */
function AccountMenu() {
  const { customer, isLoading } = useAuth()
  const logOut = useLogOutWithMessage()

  // Invisible but taking its space, so the bar does not jump while the login is checked.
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
          <span title={getDisplayName(customer)} className={styles.accountName}>
            {getDisplayName(customer)}
          </span>
          <ChevronDownIcon aria-hidden className={styles.accountChevron} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent variant="flat" align="end" sideOffset={12}>
        <DropdownMenuItem variant="flat" onSelect={logOut}>
          <LogOutIcon aria-hidden />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The toast is here, not in `AuthProvider.logout()`, so an automatic logout shows no message. */
function useLogOutWithMessage() {
  const { logout } = useAuth()

  return () => {
    logout()
    toast("You have been logged out.")
  }
}

function getDisplayName(customer: Customer) {
  const fullName = `${customer.firstName} ${customer.lastName}`.trim()
  return customer.displayName.trim() || fullName || ACCOUNT_LINK.label
}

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

/** The white logo file is used as a mask over the primary color (no green copy needed). */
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
