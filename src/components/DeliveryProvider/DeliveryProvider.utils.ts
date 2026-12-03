import { format, startOfDay } from "date-fns"

export type DeliveryTimeSlot = {
  id: string
  label: string
}

/**
 * PLACEHOLDER time slots: the three from the Figma "Choose Delivery Date" dropdown. The
 * delivery + checkout phase replaces this with the slots from the API.
 */
export const DELIVERY_TIME_SLOTS: DeliveryTimeSlot[] = [
  { id: "11-14", label: "11AM - 2PM" },
  { id: "15-17", label: "3PM - 5PM" },
  { id: "18-20", label: "6PM - 8PM" },
]

/** Fewest and most digits a phone number may have (Indonesian numbers, with or without 62). */
const PHONE_MIN_DIGITS = 9
const PHONE_MAX_DIGITS = 15

/**
 * The first day that can be picked: today. Every day before it is disabled in the calendar.
 *
 * @example
 * getEarliestDeliveryDate(new Date("2025-12-24T15:30")) // 24 Dec 2025, 00:00
 */
export function getEarliestDeliveryDate(now: Date) {
  return startOfDay(now)
}

/**
 * True when the date is before the earliest day that can be picked.
 *
 * @example
 * isPastDate(new Date("2025-12-23"), new Date("2025-12-24T10:00")) // true
 */
export function isPastDate(date: Date, now: Date) {
  return date < getEarliestDeliveryDate(now)
}

/**
 * The date as the Figma field shows it.
 *
 * @example
 * formatDeliveryDate(new Date("2025-12-25")) // "December 25th, 2025"
 */
export function formatDeliveryDate(date: Date) {
  return format(date, "MMMM do, yyyy")
}

/**
 * Why a phone number is not valid, or null when it is. Spaces, dashes, dots and brackets are
 * allowed for readability, and it may start with "+". What is left must be 9 to 15 digits.
 *
 * @example
 * getPhoneError("0812-3456-7890") // null
 * getPhoneError("+62 812 3456 7890") // null
 * getPhoneError("0812abc") // "Use numbers only"
 * getPhoneError("0812") // "Enter 9 to 15 digits"
 */
export function getPhoneError(phone: string): string | null {
  const trimmed = phone.trim()
  if (!trimmed) return "Enter your phone number"
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return "Use numbers only"

  const digitCount = trimmed.replace(/\D/g, "").length
  if (digitCount < PHONE_MIN_DIGITS || digitCount > PHONE_MAX_DIGITS) {
    return `Enter ${PHONE_MIN_DIGITS} to ${PHONE_MAX_DIGITS} digits`
  }
  return null
}

/** True when a date, a time slot and a valid phone number are all filled in. */
export function isDeliveryComplete(delivery: {
  date: Date | undefined
  timeSlotId: string | null
  phone: string
}) {
  return (
    delivery.date !== undefined &&
    delivery.timeSlotId !== null &&
    getPhoneError(delivery.phone) === null
  )
}
