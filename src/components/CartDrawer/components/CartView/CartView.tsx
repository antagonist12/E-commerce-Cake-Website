import Link from "next/link"

import { Loader2Icon, XIcon } from "lucide-react"

import { ArrowSlide } from "@/components/ArrowSlide/ArrowSlide"
import { Button } from "@/components/ui/button"
import { SheetClose, SheetTitle } from "@/components/ui/sheet"
import type { CartLine } from "@/lib/cart/cart.types"
import { formatPrice } from "@/lib/price"
import { cn } from "@/lib/utils"

import { styles as drawerStyles } from "../../CartDrawer.styles"
import { CartItem } from "../CartItem/CartItem"
import { styles } from "./CartView.styles"

type CartViewProps = {
  lines: CartLine[]
  /** From the API, in thousands of rupiah. */
  subtotal: number
  /** Currency of the subtotal, from the API. */
  currencyCode: string
  /** True while a cart request or checkout runs. REMOVE waits for it. */
  isPending: boolean
  /** True while checkout runs: the close X and EDIT are disabled too (the panel is locked). */
  isCheckingOut: boolean
  /**
   * True while the cart follows a login change (restore or link). The body shows
   * "Loading your cart..." instead of the lines, so an old or empty cart never flashes.
   */
  isSyncing: boolean
  onEdit: (id: string) => void
  onRemove: (id: string) => void
  onChooseDelivery: () => void
}

/**
 * Figma "Add to Cart": title, the list of lines, and the subtotal bar with the delivery button.
 * An empty cart shows a short message instead, with no subtotal bar. While the saved cart is
 * still loading (empty and busy) the body stays blank, so "empty" never flashes up by mistake.
 */
export function CartView({
  lines,
  subtotal,
  currencyCode,
  isPending,
  isCheckingOut,
  isSyncing,
  onEdit,
  onRemove,
  onChooseDelivery,
}: CartViewProps) {
  const isEmpty = lines.length === 0

  return (
    <>
      <div className={cn(drawerStyles.header, drawerStyles.headerDesktop)}>
        <div className={styles.titleRow}>
          <SheetTitle className={styles.title}>Cart</SheetTitle>
          <SheetClose asChild>
            <Button variant="text" size="icon-xs" aria-label="Close cart" disabled={isCheckingOut}>
              <XIcon className={styles.closeIcon} />
            </Button>
          </SheetClose>
        </div>
        <p className={styles.priceNote}>*All prices shown are in thousands of rupiah</p>
      </div>

      <div className={cn(drawerStyles.body, drawerStyles.bodyDesktop)}>
        {isSyncing ? (
          <CartUpdating />
        ) : isEmpty ? (
          !isPending && <EmptyCart />
        ) : (
          <ul className={styles.lines}>
            {lines.map((line, index) => (
              <CartItem
                key={line.id}
                enterIndex={index}
                line={line}
                isPending={isPending}
                isEditDisabled={isCheckingOut}
                onEdit={() => onEdit(line.id)}
                onRemove={() => onRemove(line.id)}
              />
            ))}
          </ul>
        )}
      </div>

      {!isEmpty && !isSyncing && (
        <div className={styles.footer}>
          <div className={styles.subtotalRow}>
            <span className={styles.subtotalLabel}>Subtotal</span>
            <span className={styles.subtotalValue}>{formatPrice(subtotal, currencyCode)}</span>
          </div>
          <Button
            variant="primary"
            size="cta-lg"
            onClick={onChooseDelivery}
            className={styles.button}
          >
            Choose Delivery Time
          </Button>
        </div>
      )}
    </>
  )
}

/** Not in Figma: shown while the cart follows a login change (restore or link). */
function CartUpdating() {
  return (
    <div role="status" className={styles.empty}>
      <Loader2Icon aria-hidden className={styles.updatingIcon} />
      <p className={styles.emptyText}>Loading your cart...</p>
    </div>
  )
}

/** A two-tier cake with a candle in plain 1.5px lines: square ends and corners, no fill. */
function CakeIllustration() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      className={styles.emptyIllustration}
    >
      {/* Flame, candle, upper tier, lower tier, plate */}
      <path d="M48 10 L51.5 16 L48 20 L44.5 16 Z" />
      <path d="M48 20 V36" />
      <rect x="26" y="36" width="44" height="20" />
      <rect x="14" y="56" width="68" height="26" />
      {/* Icing lines */}
      <path d="M26 44 H70 M14 66 H82" />
      <path d="M6 82 H90 L84 88 H12 Z" />
    </svg>
  )
}

/** Not in Figma: shown when the cart has no lines: a picture, two lines of text and SHOP NOW. */
function EmptyCart() {
  return (
    <div className={cn(styles.empty, styles.emptyEnter)}>
      <CakeIllustration />
      <p className={styles.emptyTitle}>Your cart is empty</p>
      <p className={styles.emptyText}>Pick something sweet from our shop.</p>
      {/* Closes the panel as it goes to the Shop. */}
      <SheetClose asChild>
        <Button asChild variant="primary" size="cta" className={styles.emptyButton}>
          <Link href="/shop">
            Shop now
            <ArrowSlide />
          </Link>
        </Button>
      </SheetClose>
    </div>
  )
}
