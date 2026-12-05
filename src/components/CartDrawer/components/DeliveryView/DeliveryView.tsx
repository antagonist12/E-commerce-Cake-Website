"use client"

import { useId, useState, type ChangeEvent } from "react"

import { CalendarIcon } from "lucide-react"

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
import {
  formatDeliveryDate,
  formatPhone,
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

type DeliveryViewProps = {
  onBack: () => void
}

/**
 * Figma "Choose Delivery Date": BACK, then
 * the delivery date, time and phone number, then PROCEED TO CHECKOUT.
 * Each field shows once the one above it is filled, as in the desktop frames. The choices are
 * saved in the shared delivery state (`useDelivery()`), so they stay after BACK or closing.
 *
 * PROCEED runs the checkout (`useCheckout()`): logged in, the order is placed here; logged out,
 * it goes to Login first. While the order is placed, every control here is disabled and the
 * button says "Processing order...". API messages show under the matching field, or above the
 * button when they are about no field.
 */
export function DeliveryView({ onBack }: DeliveryViewProps) {
  const { date: savedDate, timeSlotId, phone, setDate, setTimeSlotId, setPhone } = useDelivery()
  const { isCheckingOut, errorMessage, fieldErrors, proceedToCheckout, clearFieldError } =
    useCheckout()
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  // The phone error waits until the field is left once, so it does not show while typing.
  const [hasLeftPhone, setHasLeftPhone] = useState(false)
  const [today] = useState(() => new Date())
  // A saved date that has passed (picked yesterday, cart opened today) is shown as not picked,
  // so the field asks for a new date and PROCEED stays disabled until one is chosen.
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
  const formErrorId = `${id}-form-error`

  // The app's own phone check comes first; the API's message shows when the app found nothing.
  const localPhoneError = hasLeftPhone ? getPhoneError(phone) : null
  const phoneError = localPhoneError ?? fieldErrors.phone
  const canProceed = isDeliveryComplete({ date, timeSlotId, phone }, today)
  const phoneDescription = `${phoneHintId} ${phoneRuleId}`

  /**
   * Keeps the phone as digits only (letters, "+" and spaces never get in, also when pasted) and
   * at most 13 of them. The dashes are ours, added by `formatPhone` when it is shown.
   *
   * Backspace on one of our dashes would change no digit, so the dash would just come back and
   * the caret would be stuck. In that case the digit in front of the caret is removed instead.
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
        {/* Figma has no title here; screen readers still get one for the panel. */}
        <SheetTitle className={styles.srOnly}>Delivery</SheetTitle>
      </div>

      <div className={cn(styles.body, styles.bodyDesktop)}>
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
          <div className={styles.field}>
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
                variant="underline-lg"
                aria-invalid={fieldErrors.deliveryTime !== undefined}
                aria-describedby={fieldErrors.deliveryTime ? timeErrorId : undefined}
              >
                <SelectValue placeholder="Pick a time" />
              </SelectTrigger>
              <SelectContent position="popper" variant="flat">
                {DELIVERY_TIME_SLOTS.map((slot) => (
                  <SelectItem key={slot.id} value={slot.id} variant="highlight">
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
          <div className={styles.field}>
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
      </div>

      <div className={cn(styles.footer, styles.footerDesktop)}>
        {/* role="alert": read out by screen readers as soon as it appears. */}
        {errorMessage && (
          <p id={formErrorId} role="alert" className={styles.formError}>
            {errorMessage}
          </p>
        )}
        <Button
          variant="primary"
          size="cta-lg"
          disabled={!canProceed || isCheckingOut}
          aria-describedby={errorMessage ? formErrorId : undefined}
          onClick={proceedToCheckout}
          className={styles.button}
        >
          {isCheckingOut ? "Processing order..." : "Proceed to Checkout"}
        </Button>
      </div>
    </>
  )
}
