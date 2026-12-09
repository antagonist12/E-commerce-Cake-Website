"use client"

import { Suspense, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { LogOutIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import { setSplashReplay } from "@/components/SplashScreen/splashReplay"
import { ThemeToggle } from "@/components/ThemeToggle/ThemeToggle"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ACCOUNT_LINK, NAV_LINKS, PROFILE_LINK } from "@/config/site"
import { cn } from "@/lib/utils"
import { useAuth } from "@/providers/AuthProvider/AuthProvider"
import { useCart } from "@/providers/CartProvider/CartProvider"

import { MobileMenu } from "./MobileMenu"
import { getDisplayName, getInitials, useLogOutWithMessage } from "./Navbar.account"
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
  // Dynamic routes (/products/[handle]) need a Suspense fallback for usePathname.
  return (
    <Suspense fallback={<NavbarBar startsTransparent={false} />}>
      <NavbarForCurrentPage />
    </Suspense>
  )
}

function NavbarForCurrentPage() {
  const pathname = usePathname()

  // Back to Home from Login or Register shows the opening screen again; any other page cancels it.
  useEffect(() => {
    if (LOGO_ONLY_PATHS.includes(pathname)) setSplashReplay(true)
    else if (pathname !== "/") setSplashReplay(false)
  }, [pathname])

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

          <li className={styles.iconItem}>
            <CartButton onOpen={openCart} />
          </li>

          <li className={cn(styles.iconItem, styles.desktopOnly)}>
            <AccountMenu />
          </li>

          <li className={styles.iconItem}>
            <ThemeToggle iconClassName={styles.themeIcon} buttonClassName={styles.iconButton} />
          </li>

          <li className={styles.mobileOnly}>
            <MobileMenu />
          </li>
        </ul>
      </nav>
    </header>
  )
}

/** A bag icon with a red bubble: the total quantity. It pops when the number changes. */
function CartButton({ onOpen }: { onOpen: () => void }) {
  const { items, isSyncing } = useCart()
  const count = items.reduce((total, line) => total + line.quantity, 0)

  // Pop only for a change after the cart is loaded.
  const [previousCount, setPreviousCount] = useState(count)
  const [popKey, setPopKey] = useState(0)
  if (count !== previousCount) {
    setPreviousCount(count)
    if (!isSyncing) setPopKey((key) => key + 1)
  }

  const label = count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"

  return (
    <Button
      variant="text"
      size="icon"
      onClick={onOpen}
      data-cart-target
      aria-label={label}
      title={label}
      className={cn(styles.iconButton, styles.cartButton)}
    >
      <ShoppingBagIcon aria-hidden className={styles.icon} />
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

/** A person icon linking to Login, or the customer's initials with the account menu. */
function AccountMenu() {
  const { customer, isLoading } = useAuth()
  const logOut = useLogOutWithMessage()

  // Invisible but taking its space, so the bar does not jump while the login is checked.
  if (isLoading) {
    return <span aria-hidden className={cn(styles.accountLink, styles.accountPlaceholder)} />
  }

  if (!customer) {
    return (
      <Link
        href={ACCOUNT_LINK.href}
        aria-label={ACCOUNT_LINK.label}
        title={ACCOUNT_LINK.label}
        className={styles.accountLink}
      >
        <UserIcon aria-hidden className={styles.icon} />
      </Link>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="text"
          size="icon"
          aria-label={`Account menu, ${getDisplayName(customer)}`}
          title={getDisplayName(customer)}
          className={styles.iconButton}
        >
          <span aria-hidden className={styles.avatar}>
            {getInitials(customer)}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent variant="flat" align="end" sideOffset={8}>
        <DropdownMenuLabel title={getDisplayName(customer)} className={styles.menuName}>
          {getDisplayName(customer)}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className={styles.menuDivider} />
        <DropdownMenuItem variant="flat" asChild>
          <Link href={PROFILE_LINK.href}>
            <UserIcon aria-hidden />
            {PROFILE_LINK.label}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem variant="flat" onSelect={logOut}>
          <LogOutIcon aria-hidden />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
