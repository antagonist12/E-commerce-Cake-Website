"use client"

import Link from "next/link"

import {
  CircleHelpIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  MessageCircleIcon,
  PencilIcon,
  StoreIcon,
  UserIcon,
  UsersIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ACCOUNT_LINK, FOOTER_COLUMNS, NAV_LINKS, PROFILE_LINK } from "@/config/site"
import { cn } from "@/lib/utils"
import { useAuth } from "@/providers/AuthProvider/AuthProvider"

import { getDisplayName, getInitials, useLogOutWithMessage } from "./Navbar.account"
import { styles } from "./MobileMenu.styles"

const LINK_ICONS: Record<string, LucideIcon> = {
  Shop: StoreIcon,
  "Group Order": UsersIcon,
  FAQ: CircleHelpIcon,
  Account: UserIcon,
}

/** The "Get in Touch" links of the footer (WhatsApp, e-mail), shown at the bottom of the panel. */
const CONTACT_LINKS = (
  FOOTER_COLUMNS.find((column) => column.heading === "Get in Touch")?.links ?? []
).map((link) => ({ ...link, Icon: link.href.startsWith("mailto:") ? MailIcon : MessageCircleIcon }))

/**
 * The hamburger and its side panel: an icon per row, the account as a card when logged in,
 * contact details at the bottom. See DESIGN.md "Mobile menu".
 */
export function MobileMenu() {
  const { customer, isLoading } = useAuth()
  const logOut = useLogOutWithMessage()
  const links = isLoading || customer ? NAV_LINKS : [...NAV_LINKS, ACCOUNT_LINK]

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="text" size="icon" aria-label="Open menu" className={styles.trigger}>
          <MenuIcon className={styles.triggerIcon} />
        </Button>
      </SheetTrigger>

      <SheetContent side="right" showCloseButton={false} className={styles.panel}>
        <SheetTitle className={styles.title}>Menu</SheetTitle>

        <div className={styles.header}>
          <span aria-hidden className={styles.logo} />
          <SheetClose className={styles.close} aria-label="Close menu">
            <XIcon aria-hidden />
          </SheetClose>
        </div>

        <nav aria-label="Mobile" className={styles.body}>
          <span aria-hidden className={styles.watermark} />

          <ul className={styles.list}>
            {links.map((link) => {
              const Icon = LINK_ICONS[link.label] ?? StoreIcon
              return (
                <li key={link.label}>
                  <SheetClose asChild>
                    <Link href={link.href} className={styles.row}>
                      <span className={cn(styles.rowIcon, styles.rowIconColors)}>
                        <Icon aria-hidden />
                      </span>
                      {link.label}
                    </Link>
                  </SheetClose>
                </li>
              )
            })}
          </ul>

          {customer && (
            <div className={styles.card}>
              <div className={styles.cardHead}>
                <span aria-hidden className={cn(styles.avatar, styles.avatarColors)}>
                  {getInitials(customer)}
                </span>
                <div className="min-w-0">
                  <p className={cn(styles.accountName, styles.accountNameColors)}>
                    {getDisplayName(customer)}
                  </p>
                  <p className={cn(styles.accountEmail, styles.accountEmailColors)}>
                    {customer.email}
                  </p>
                </div>
              </div>
              <SheetClose asChild>
                <Link href={PROFILE_LINK.href} className={styles.row}>
                  <span className={cn(styles.rowIcon, styles.rowIconColors)}>
                    <PencilIcon aria-hidden />
                  </span>
                  {PROFILE_LINK.label}
                </Link>
              </SheetClose>
              <SheetClose asChild>
                <button
                  type="button"
                  onClick={logOut}
                  className={cn(styles.row, "w-full text-left")}
                >
                  <span className={cn(styles.rowIcon, styles.rowIconColors)}>
                    <LogOutIcon aria-hidden />
                  </span>
                  Logout
                </button>
              </SheetClose>
            </div>
          )}
        </nav>

        <div className={styles.footer}>
          {CONTACT_LINKS.map(({ Icon, href, label, prefix }) => (
            <a key={href} href={href} className={styles.contact}>
              <Icon aria-hidden className={styles.contactIcon} />
              <span>
                {prefix ? `${prefix} ` : ""}
                {label}
              </span>
            </a>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
