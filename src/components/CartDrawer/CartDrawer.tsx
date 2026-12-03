"use client"

import { useId, useState } from "react"

import Image from "next/image"

import { CalendarIcon, MinusIcon, PlusIcon, XIcon } from "lucide-react"

import { useCart } from "@/components/CartProvider/CartProvider"
import {
  getLineTotal,
  getSubtotal,
  type CartLineChanges,
} from "@/components/CartProvider/CartProvider.utils"
import { useDelivery } from "@/components/DeliveryProvider/DeliveryProvider"
import {
  DELIVERY_TIME_SLOTS,
  formatDeliveryDate,
  getPhoneError,
  isDeliveryComplete,
  isPastDate,
} from "@/components/DeliveryProvider/DeliveryProvider.utils"
import { NoteField } from "@/components/NoteField/NoteField"
import {
  CAKE_WORDING_MAX_LENGTH,
  GREETING_CARD_MAX_LENGTH,
  getNoteStatus,
  toSavedNote,
} from "@/components/NoteField/NoteField.utils"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"
import type { CartLine } from "@/lib/cart/types"
import { cn } from "@/lib/utils"

import { styles } from "./CartDrawer.styles"
import { describeLine, formatPrice, useIsDesktop } from "./CartDrawer.utils"

/**
 * The cart, as a panel over the page. Desktop: slides in from the right (Figma "Add to Cart",
 * 1440). Mobile: comes up from the bottom and fills the screen (Figma "Add to Cart", 360).
 *
 * Rendered once in the root layout. The lines and whether it is open come from the shared cart
 * (`useCart()`), so the navbar CART button and Add to Cart on the product page can open it.
 * The only state kept here is which view is showing: the cart, Edit Cart for one line, or the
 * delivery form ("Choose delivery time"). Closing the panel always goes back to the cart.
 */
export function CartDrawer() {
  const isDesktop = useIsDesktop()
  const { items, isOpen, openCart, closeCart, updateLine, removeItem } = useCart()
  const [view, setView] = useState<DrawerView>({ name: "cart" })

  const editingLine =
    view.name === "edit" ? items.find((line) => line.id === view.lineId) : undefined

  function handleOpenChange(open: boolean) {
    setView({ name: "cart" })
    if (open) openCart()
    else closeCart()
  }

  function renderView() {
    if (editingLine) {
      return (
        <EditLineView
          // A new key resets the quantity when another line is opened.
          key={editingLine.id}
          line={editingLine}
          onBack={() => setView({ name: "cart" })}
          onUpdate={(changes) => {
            updateLine(editingLine.id, changes)
            setView({ name: "cart" })
          }}
        />
      )
    }
    if (view.name === "delivery") {
      return <DeliveryView onBack={() => setView({ name: "cart" })} />
    }
    return (
      <CartView
        lines={items}
        onEdit={(lineId) => setView({ name: "edit", lineId })}
        onRemove={removeItem}
        onChooseDelivery={() => setView({ name: "delivery" })}
      />
    )
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        showCloseButton={false}
        overlayClassName={styles.overlay}
        className={cn(styles.panel, styles.panelDesktop)}
      >
        {renderView()}
      </SheetContent>
    </Sheet>
  )
}

/** Which view the panel shows. */
type DrawerView = { name: "cart" } | { name: "edit"; lineId: string } | { name: "delivery" }

type CartViewProps = {
  lines: CartLine[]
  onEdit: (id: string) => void
  onRemove: (id: string) => void
  onChooseDelivery: () => void
}

/** Title, the list of lines, and the subtotal bar with the delivery button. */
function CartView({ lines, onEdit, onRemove, onChooseDelivery }: CartViewProps) {
  return (
    <>
      <div className={cn(styles.header, styles.headerDesktop)}>
        <div className={styles.titleRow}>
          <SheetTitle className={styles.title}>Cart</SheetTitle>
          <SheetClose className={styles.closeButton} aria-label="Close cart">
            <XIcon className={styles.closeIcon} />
          </SheetClose>
        </div>
        <p className={styles.priceNote}>*All prices shown are in thousands of rupiah</p>
      </div>

      <div className={cn(styles.body, styles.bodyDesktop)}>
        {lines.length === 0 ? (
          <p className={styles.empty}>Your cart is empty.</p>
        ) : (
          <ul className={styles.lines}>
            {lines.map((line) => (
              <CartItem
                key={line.id}
                line={line}
                onEdit={() => onEdit(line.id)}
                onRemove={() => onRemove(line.id)}
              />
            ))}
          </ul>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.subtotalRow}>
          <span className={styles.subtotalLabel}>Subtotal</span>
          <span className={styles.subtotalValue}>{formatPrice(getSubtotal(lines))}</span>
        </div>
        <button
          type="button"
          disabled={lines.length === 0}
          onClick={onChooseDelivery}
          className={styles.primaryButton}
        >
          Choose Delivery Time
        </button>
      </div>
    </>
  )
}

type CartItemProps = {
  line: CartLine
  onEdit: () => void
  onRemove: () => void
}

/** One line: photo, name, size (and extras), price, quantity, EDIT and REMOVE. */
function CartItem({ line, onEdit, onRemove }: CartItemProps) {
  return (
    <li className={styles.item}>
      <div className={styles.itemImageWrapper}>
        <Image
          src={line.image.url}
          alt={line.image.altText}
          fill
          sizes="80px"
          className={styles.itemImage}
        />
      </div>

      <div className={styles.itemInfo}>
        <div className={styles.itemTopRow}>
          <h3 className={styles.itemName}>{line.productName}</h3>
          <span className={styles.itemPrice}>{formatPrice(getLineTotal(line))}</span>
        </div>
        <p className={styles.itemDetails}>{describeLine(line)}</p>

        <div className={styles.itemBottomRow}>
          <span className={styles.itemQuantity}>
            <span className={styles.itemQuantityNumber}>{line.quantity}</span>x
          </span>
          <div className={styles.itemActions}>
            <button type="button" onClick={onEdit} className={styles.textButton}>
              Edit
            </button>
            <button type="button" onClick={onRemove} className={styles.textButton}>
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}

type EditLineViewProps = {
  line: CartLine
  onBack: () => void
  onUpdate: (changes: CartLineChanges) => void
}

/**
 * Figma "Edit Cart": BACK, product name, cake wording and greeting card, quantity +/- with the
 * line price, and UPDATE. Starts from the line's current values; nothing changes until UPDATE.
 */
function EditLineView({ line, onBack, onUpdate }: EditLineViewProps) {
  const [quantity, setQuantity] = useState(line.quantity)
  // null = box not ticked (same as on the product page).
  const [cakeWording, setCakeWording] = useState(line.cakeWording ?? null)
  const [greetingCard, setGreetingCard] = useState(line.greetingCard ?? null)

  const hasNoteOverLimit =
    getNoteStatus(cakeWording, CAKE_WORDING_MAX_LENGTH).isOverLimit ||
    getNoteStatus(greetingCard, GREETING_CARD_MAX_LENGTH).isOverLimit

  function handleUpdate() {
    onUpdate({
      quantity,
      // Unticked, or ticked with nothing typed, removes the note from the line.
      cakeWording: toSavedNote(cakeWording),
      greetingCard: toSavedNote(greetingCard),
    })
  }

  return (
    <>
      <div className={cn(styles.header, styles.headerDesktop)}>
        <button type="button" onClick={onBack} className={styles.backButton}>
          Back
        </button>
        <SheetTitle className={styles.editTitle}>{line.productName}</SheetTitle>
      </div>

      <div className={cn(styles.body, styles.bodyDesktop)}>
        <NoteField
          label="Add Cake Wording"
          maxLength={CAKE_WORDING_MAX_LENGTH}
          value={cakeWording}
          onChange={setCakeWording}
        />
        <hr className={styles.dashedDivider} />
        <NoteField
          label="Add Greeting Card"
          maxLength={GREETING_CARD_MAX_LENGTH}
          value={greetingCard}
          onChange={setGreetingCard}
        />
        <hr className={styles.solidDivider} />

        <div className={styles.editQuantityRow}>
          <div className={styles.quantityControls}>
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity(quantity - 1)}
              className={styles.quantityButton}
            >
              <MinusIcon className={styles.quantityIcon} />
            </button>
            <span aria-live="polite" className={styles.quantityValue}>
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity(quantity + 1)}
              className={styles.quantityButton}
            >
              <PlusIcon className={styles.quantityIcon} />
            </button>
          </div>
          <span className={styles.editPrice}>{formatPrice(line.price * quantity)}</span>
        </div>
      </div>

      <div className={styles.editFooter}>
        <button
          type="button"
          disabled={hasNoteOverLimit}
          onClick={handleUpdate}
          className={styles.primaryButton}
        >
          Update
        </button>
      </div>
    </>
  )
}

type DeliveryViewProps = {
  onBack: () => void
}

/**
 * Figma "Choose Delivery Date" (desktop 83:15853, 86:30, 86:214; mobile 234:4939): BACK, then
 * the delivery date, time and phone number, then PROCEED TO CHECKOUT.
 * Each field shows once the one above it is filled, as in the desktop frames. The choices are
 * saved in the shared delivery state (`useDelivery()`), so they stay after BACK or closing.
 */
function DeliveryView({ onBack }: DeliveryViewProps) {
  const { date, timeSlotId, phone, setDate, setTimeSlotId, setPhone } = useDelivery()
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  // The phone error waits until the field is left once, so it does not show while typing.
  const [hasLeftPhone, setHasLeftPhone] = useState(false)
  const [today] = useState(() => new Date())

  const id = useId()
  const dateId = `${id}-date`
  const timeId = `${id}-time`
  const phoneId = `${id}-phone`
  const phoneHintId = `${id}-phone-hint`
  const phoneErrorId = `${id}-phone-error`

  const phoneError = getPhoneError(phone)
  const showPhoneError = hasLeftPhone && phoneError !== null
  const canProceed = isDeliveryComplete({ date, timeSlotId, phone })

  return (
    <>
      <div className={cn(styles.header, styles.headerDesktop)}>
        <button type="button" onClick={onBack} className={styles.backButton}>
          Back
        </button>
        {/* Figma has no title here; screen readers still get one for the panel. */}
        <SheetTitle className={styles.srOnly}>Delivery</SheetTitle>
      </div>

      <div className={cn(styles.deliveryBody, styles.deliveryBodyDesktop)}>
        <div className={styles.field}>
          <Label htmlFor={dateId} className={styles.fieldLabel}>
            Delivery Date
          </Label>
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <button
                id={dateId}
                type="button"
                className={styles.fieldControl({ empty: date === undefined })}
              >
                {date ? formatDeliveryDate(date) : "Pick a date"}
                <CalendarIcon className={styles.fieldIcon} />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className={styles.calendarPopover}>
              <Calendar
                mode="single"
                required
                autoFocus
                selected={date}
                defaultMonth={date ?? today}
                disabled={(day) => isPastDate(day, today)}
                onSelect={(day) => {
                  setDate(day)
                  setIsCalendarOpen(false)
                }}
                className={styles.calendar}
              />
            </PopoverContent>
          </Popover>
        </div>

        {date && (
          <div className={styles.field}>
            <Label htmlFor={timeId} className={styles.fieldLabel}>
              Delivery Time
            </Label>
            <Select value={timeSlotId ?? undefined} onValueChange={setTimeSlotId}>
              <SelectTrigger id={timeId} className={styles.selectTrigger}>
                <SelectValue placeholder="Pick a time" />
              </SelectTrigger>
              <SelectContent position="popper" className={styles.selectContent}>
                {DELIVERY_TIME_SLOTS.map((slot) => (
                  <SelectItem key={slot.id} value={slot.id} className={styles.selectItem}>
                    {slot.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {date && timeSlotId && (
          <div className={styles.field}>
            <Label htmlFor={phoneId} className={styles.fieldLabel}>
              Phone Number
            </Label>
            <Input
              id={phoneId}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Input phone number"
              value={phone}
              aria-invalid={showPhoneError}
              aria-describedby={showPhoneError ? `${phoneHintId} ${phoneErrorId}` : phoneHintId}
              onChange={(event) => setPhone(event.target.value)}
              onBlur={() => setHasLeftPhone(true)}
              className={styles.phoneInput}
            />
            <p id={phoneHintId} className={styles.fieldHint}>
              Enter your phone number or your U+Rewards phone number to earn U+ points on this
              order.
            </p>
            {showPhoneError && (
              <p id={phoneErrorId} className={styles.fieldError}>
                {phoneError}
              </p>
            )}
          </div>
        )}
      </div>

      <div className={cn(styles.deliveryFooter, styles.deliveryFooterDesktop)}>
        {/* Checkout needs login (Figma "Login/Register" comes next), so this does nothing yet. */}
        <button type="button" disabled={!canProceed} className={styles.primaryButton}>
          Proceed to Checkout
        </button>
      </div>
    </>
  )
}
