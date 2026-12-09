import type { ReactNode } from "react"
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
  /** True while checkout runs: close X and EDIT are disabled too. */
  isCheckingOut: boolean
  /** True while the cart follows a login change: shows "Loading your cart..." so an old or empty cart never flashes. */
  isSyncing: boolean
  onEdit: (id: string) => void
  onRemove: (id: string) => void
  onChangeQuantity: (id: string, quantity: number) => void
  onChooseDelivery: () => void
  /** Shown under SHOP NOW when the cart is empty (best sellers, from the layout). */
  emptySuggestions?: ReactNode
}

/**
 * Figma "Add to Cart": title, lines, subtotal bar with the delivery button.
 * Empty: a message instead; while loading the body stays blank.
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
  onChangeQuantity,
  onChooseDelivery,
  emptySuggestions,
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
          !isPending && <EmptyCart suggestions={emptySuggestions} />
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
                onChangeQuantity={(quantity) => onChangeQuantity(line.id, quantity)}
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

/** Bubbles (crumbs) around the cake: each swells, glows and fades on its own time. */
const BUBBLES = [
  { position: "top-1 -right-3 size-2.5", red: false, delay: "0.3s", duration: "3.4s" },
  { position: "bottom-3 -left-6 size-2", red: true, delay: "1.4s", duration: "3s" },
  { position: "top-6 -left-9 size-1.5", red: false, delay: "2.2s", duration: "3.8s" },
  { position: "-right-8 bottom-8 size-1.5", red: true, delay: "0.9s", duration: "3.2s" },
  { position: "top-14 -right-9 size-2", red: true, delay: "2.7s", duration: "3.6s" },
  { position: "-bottom-1 left-1/3 size-2.5", red: false, delay: "1.8s", duration: "3.3s" },
  { position: "-top-2 left-1/3 size-2", red: true, delay: "3.1s", duration: "3.5s" },
]

/** Sparkles around the cake: each comes and goes on its own time, so a few are always lit. */
const SPARKLES = [
  { position: "top-2 left-8 size-5", delay: "0s", duration: "2.6s" },
  { position: "top-0 right-14 size-3", delay: "1.1s", duration: "3.2s" },
  { position: "top-16 -right-3 size-5", delay: "0.5s", duration: "2.9s" },
  { position: "right-0 bottom-16 size-3", delay: "2.1s", duration: "3.4s" },
  { position: "right-9 bottom-2 size-4", delay: "1.6s", duration: "2.4s" },
  { position: "bottom-4 left-10 size-3", delay: "0.8s", duration: "3.1s" },
  { position: "bottom-20 -left-4 size-5", delay: "2.5s", duration: "2.7s" },
  { position: "top-20 -left-2 size-3", delay: "1.9s", duration: "3.6s" },
]

/** A four-point sparkle. */
function Sparkle({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 12 12" fill="currentColor" className={className}>
      <path d="M6 0 L7.3 4.7 L12 6 L7.3 7.3 L6 12 L4.7 7.3 L0 6 L4.7 4.7 Z" />
    </svg>
  )
}

/** A two-tier cake with a candle in plain 1.5px lines (no fill). */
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
      className={cn(styles.emptyIllustration, styles.emptyFloat)}
    >
      {/* Flame, candle, upper tier, lower tier, plate */}
      <path d="M48 10 L51.5 16 L48 20 L44.5 16 Z" className={styles.emptyFlame} />
      <path d="M48 20 V36" />
      <rect x="26" y="36" width="44" height="20" />
      <rect x="14" y="56" width="68" height="26" />
      {/* Icing lines */}
      <path d="M26 44 H70 M14 66 H82" />
      <path d="M6 82 H90 L84 88 H12 Z" />
    </svg>
  )
}

/** Not in Figma: no lines. A floating cake with sparkles, text, SHOP NOW and best sellers (if given). */
function EmptyCart({ suggestions }: { suggestions?: ReactNode }) {
  return (
    <div className={cn(styles.empty, styles.emptyEnter)}>
      <div aria-hidden className={styles.emptyStage}>
        <span className={styles.emptyRing} />
        <span className={styles.emptyDisc} />
        {BUBBLES.map(({ position, red, delay, duration }) => (
          <span
            key={position}
            className={cn(red ? styles.emptyDotRed : styles.emptyDotGreen, position)}
            style={{ animationDelay: delay, animationDuration: duration }}
          />
        ))}
        {SPARKLES.map(({ position, delay, duration }) => (
          <span
            key={position}
            className={cn(styles.emptySparkle, position)}
            style={{ animationDelay: delay, animationDuration: duration }}
          >
            <Sparkle className="size-full" />
          </span>
        ))}
        <CakeIllustration />
      </div>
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
      {suggestions}
    </div>
  )
}
