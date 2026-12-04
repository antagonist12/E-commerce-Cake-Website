"use client"

import { useId, useState } from "react"
import { useRouter } from "next/navigation"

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
  getPhoneError,
  isDeliveryComplete,
  isPastDate,
} from "@/lib/delivery/delivery.utils"
import { DELIVERY_TIME_SLOTS } from "@/lib/mock/delivery"
import { cn } from "@/lib/utils"
import { useCart } from "@/providers/CartProvider/CartProvider"
import { useDelivery } from "@/providers/DeliveryProvider/DeliveryProvider"

import { styles as drawerStyles } from "../../CartDrawer.styles"
import { styles } from "./DeliveryView.styles"

type DeliveryViewProps = {
  onBack: () => void
}

/**
 * Figma "Choose Delivery Date": BACK, then
 * the delivery date, time and phone number, then PROCEED TO CHECKOUT (goes to Login).
 * Each field shows once the one above it is filled, as in the desktop frames. The choices are
 * saved in the shared delivery state (`useDelivery()`), so they stay after BACK or closing.
 */
export function DeliveryView({ onBack }: DeliveryViewProps) {
  const { date: savedDate, timeSlotId, phone, setDate, setTimeSlotId, setPhone } = useDelivery()
  const { closeCart } = useCart()
  const router = useRouter()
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
  const phoneHintId = `${id}-phone-hint`
  const phoneErrorId = `${id}-phone-error`

  const phoneError = getPhoneError(phone)
  const showPhoneError = hasLeftPhone && phoneError !== null
  const canProceed = isDeliveryComplete({ date, timeSlotId, phone }, today)

  return (
    <>
      <div className={cn(drawerStyles.header, drawerStyles.headerDesktop)}>
        <Button
          variant="text"
          size="inline-sm"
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
              <Button id={dateId} variant="field" size="field" data-empty={date === undefined}>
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
                  setIsCalendarOpen(false)
                }}
                className={styles.calendar}
              />
            </PopoverContent>
          </Popover>
        </div>

        {date && (
          <div className={styles.field}>
            <Label htmlFor={timeId} variant="field">
              Delivery Time
            </Label>
            <Select value={timeSlotId ?? undefined} onValueChange={setTimeSlotId}>
              <SelectTrigger id={timeId} variant="underline-lg">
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
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Input phone number"
              value={phone}
              aria-invalid={showPhoneError}
              aria-describedby={showPhoneError ? `${phoneHintId} ${phoneErrorId}` : phoneHintId}
              onChange={(event) => setPhone(event.target.value)}
              onBlur={() => setHasLeftPhone(true)}
            />
            <p id={phoneHintId} className={styles.hint}>
              Enter your phone number or your U+Rewards phone number to earn U+ points on this
              order.
            </p>
            {showPhoneError && (
              <p id={phoneErrorId} className={styles.error}>
                {phoneError}
              </p>
            )}
          </div>
        )}
      </div>

      <div className={cn(styles.footer, styles.footerDesktop)}>
        {/* Checkout needs an account, so this goes to Login (Figma "Login/Register" comes next). */}
        <Button
          variant="primary"
          size="cta-lg"
          disabled={!canProceed}
          onClick={() => {
            closeCart()
            router.push("/login")
          }}
          className={styles.button}
        >
          Proceed to Checkout
        </Button>
      </div>
    </>
  )
}
