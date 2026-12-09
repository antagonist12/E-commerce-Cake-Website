"use client"

import { useId, useState, type ChangeEvent } from "react"

import { CalendarIcon, ClockIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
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
import { SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import {
  ADDRESS_MAX_LENGTH,
  formatDeliveryDate,
  formatPhone,
  getAddressError,
  getPhoneError,
  isDeliveryComplete,
  isPastDate,
  toPhoneDigits,
} from "@/lib/delivery/delivery.utils"
import { DELIVERY_TIME_SLOTS } from "@/lib/mock/delivery"
import { cn } from "@/lib/utils"
import { useCheckout } from "@/providers/CheckoutProvider/CheckoutProvider"
import { useDelivery } from "@/providers/DeliveryProvider/DeliveryProvider"

import { styles as drawerStyles } from "../../CartDrawer.styles"
import { styles } from "./DeliveryView.styles"
import { OrderSummary } from "./OrderSummary"

type DeliveryViewProps = {
  onBack: () => void
}

/**
 * Figma "Choose Delivery Date". Each field shows once the one above is filled; values live in
 * `useDelivery()`, so they survive BACK and closing.
 */
export function DeliveryView({ onBack }: DeliveryViewProps) {
  const {
    date: savedDate,
    timeSlotId,
    phone,
    address,
    setDate,
    setTimeSlotId,
    setPhone,
    setAddress,
  } = useDelivery()
  const { isCheckingOut, fieldErrors, proceedToCheckout, clearFieldError } = useCheckout()
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  // Not while typing: the phone error waits until the field is left once.
  const [hasLeftPhone, setHasLeftPhone] = useState(false)
  // Same for the address.
  const [hasLeftAddress, setHasLeftAddress] = useState(false)
  const [today] = useState(() => new Date())
  // A saved date that has passed counts as not picked.
  const date = savedDate && !isPastDate(savedDate, today) ? savedDate : undefined

  const id = useId()
  const dateId = `${id}-date`
  const timeId = `${id}-time`
  const phoneId = `${id}-phone`
  const dateErrorId = `${id}-date-error`
  const timeErrorId = `${id}-time-error`
  const phoneHintId = `${id}-phone-hint`
  const phoneRuleId = `${id}-phone-rule`
  const phoneErrorId = `${id}-phone-error`
  const addressId = `${id}-address`
  const addressCounterId = `${id}-address-counter`
  const addressErrorId = `${id}-address-error`

  const localPhoneError = hasLeftPhone ? getPhoneError(phone) : null
  const phoneError = localPhoneError ?? fieldErrors.phone
  const addressError = hasLeftAddress ? getAddressError(address) : null
  const canProceed = isDeliveryComplete({ date, timeSlotId, phone, address }, today)
  const phoneDescription = `${phoneHintId} ${phoneRuleId}`

  /**
   * Stores digits only (dashes are display). Backspace on a dash would do nothing (caret stuck),
   * so the digit before it is removed.
   */
  function handlePhoneChange(event: ChangeEvent<HTMLInputElement>) {
    const { value, selectionStart } = event.target
    let digits = toPhoneDigits(value)
    const removedOnlyADash = digits === phone && value.length < formatPhone(phone).length
    if (removedOnlyADash && selectionStart !== null) {
      const digitsBeforeCaret = toPhoneDigits(value.slice(0, selectionStart)).length
      if (digitsBeforeCaret > 0) {
        digits = digits.slice(0, digitsBeforeCaret - 1) + digits.slice(digitsBeforeCaret)
      }
    }
    setPhone(digits)
    clearFieldError("phone")
  }

  return (
    <>
      <div className={cn(drawerStyles.header, drawerStyles.headerDesktop)}>
        <Button
          variant="text"
          size="inline-sm"
          disabled={isCheckingOut}
          onClick={onBack}
          className={drawerStyles.backButton}
        >
          Back
        </Button>
        {/* No title in Figma; a visible one tells where you are (same look as "Cart"). */}
        <SheetTitle className={styles.title}>Delivery Details</SheetTitle>
      </div>

      <div className={cn(styles.body, styles.bodyDesktop)}>
        <OrderSummary date={date} />

        <div className={styles.field}>
          <Label htmlFor={dateId} variant="field">
            Delivery Date
          </Label>
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                id={dateId}
                variant="field"
                size="field"
                data-empty={date === undefined}
                disabled={isCheckingOut}
                aria-invalid={fieldErrors.deliveryDate !== undefined}
                aria-describedby={fieldErrors.deliveryDate ? dateErrorId : undefined}
              >
                {date ? formatDeliveryDate(date) : "Pick a date"}
                <CalendarIcon className={styles.fieldIcon} />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" variant="flat">
              <Calendar
                mode="single"
                required
                autoFocus
                selected={date}
                defaultMonth={date ?? today}
                disabled={(day) => isPastDate(day, today)}
                onSelect={(day) => {
                  setDate(day)
                  clearFieldError("deliveryDate")
                  setIsCalendarOpen(false)
                }}
                className={styles.calendar}
              />
            </PopoverContent>
          </Popover>
          {fieldErrors.deliveryDate && (
            <p id={dateErrorId} className={styles.error}>
              {fieldErrors.deliveryDate}
            </p>
          )}
        </div>

        {date && (
          <div className={cn(styles.field, styles.fieldEnter)}>
            <Label htmlFor={timeId} variant="field">
              Delivery Time
            </Label>
            <Select
              value={timeSlotId ?? undefined}
              disabled={isCheckingOut}
              onValueChange={(slotId) => {
                setTimeSlotId(slotId)
                clearFieldError("deliveryTime")
              }}
            >
              <SelectTrigger
                id={timeId}
                variant="field-box"
                aria-invalid={fieldErrors.deliveryTime !== undefined}
                aria-describedby={fieldErrors.deliveryTime ? timeErrorId : undefined}
              >
                <span className={styles.timeValue}>
                  <ClockIcon aria-hidden className={styles.timeIcon} />
                  <SelectValue placeholder="Pick a time" />
                </span>
              </SelectTrigger>
              <SelectContent position="popper" variant="menu">
                {DELIVERY_TIME_SLOTS.map((slot) => (
                  <SelectItem key={slot.id} value={slot.id} variant="menu">
                    {slot.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors.deliveryTime && (
              <p id={timeErrorId} className={styles.error}>
                {fieldErrors.deliveryTime}
              </p>
            )}
          </div>
        )}

        {date && timeSlotId && (
          <div className={cn(styles.field, styles.fieldEnter)}>
            <Label htmlFor={phoneId} variant="field">
              Phone Number
            </Label>
            <Input
              id={phoneId}
              variant="underline-lg"
              // Text, not "tel"/"number", so our dashes can show; a number keypad on phones.
              type="text"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="Input phone number"
              value={formatPhone(phone)}
              disabled={isCheckingOut}
              aria-invalid={Boolean(phoneError)}
              aria-describedby={
                phoneError ? `${phoneDescription} ${phoneErrorId}` : phoneDescription
              }
              onChange={handlePhoneChange}
              onBlur={() => setHasLeftPhone(true)}
            />
            <p id={phoneHintId} className={styles.hint}>
              Enter your phone number or your U+Rewards phone number to earn U+ points on this
              order.
            </p>
            <p id={phoneRuleId} className={styles.hint}>
              Numbers only, at least 9 digits (e.g. 0812-3456-7890)
            </p>
            {phoneError && (
              <p id={phoneErrorId} className={styles.error}>
                {phoneError}
              </p>
            )}
          </div>
        )}

        {date && timeSlotId && (
          <div className={cn(styles.field, styles.fieldEnter)}>
            <Label htmlFor={addressId} variant="field">
              Delivery address
            </Label>
            <div className={styles.addressWrapper}>
              <Textarea
                id={addressId}
                variant="note"
                rows={3}
                maxLength={ADDRESS_MAX_LENGTH}
                autoComplete="street-address"
                placeholder="Street, number, district, city"
                value={address}
                disabled={isCheckingOut}
                aria-invalid={Boolean(addressError)}
                aria-describedby={
                  addressError ? `${addressCounterId} ${addressErrorId}` : addressCounterId
                }
                onChange={(event) => setAddress(event.target.value)}
                onBlur={() => setHasLeftAddress(true)}
                className={styles.addressBox}
              />
              <span id={addressCounterId} className={styles.addressCounter}>
                {address.length}/{ADDRESS_MAX_LENGTH}
              </span>
            </div>
            {addressError && (
              <p id={addressErrorId} className={styles.error}>
                {addressError}
              </p>
            )}
          </div>
        )}
      </div>

      <div className={cn(styles.footer, styles.footerDesktop)}>
        <Button
          variant="primary"
          size="cta-lg"
          disabled={!canProceed || isCheckingOut}
          onClick={proceedToCheckout}
          className={styles.button}
        >
          {isCheckingOut ? "Processing order..." : "Proceed to Checkout"}
        </Button>
      </div>
    </>
  )
}
