import { format, isValid, parse, startOfDay } from "date-fns"

const PHONE_MIN_DIGITS = 9
const PHONE_MAX_DIGITS = 13
export const ADDRESS_MAX_LENGTH = 200

/** The first day that can be picked (today, 00:00); earlier days are disabled in the calendar. */
export function getEarliestDeliveryDate(now: Date) {
  return startOfDay(now)
}

export function isPastDate(date: Date, now: Date) {
  return date < getEarliestDeliveryDate(now)
}

/** @example formatDeliveryDate(new Date("2025-12-25")) // "December 25th, 2025" */
export function formatDeliveryDate(date: Date) {
  return format(date, "MMMM do, yyyy")
}

/**
 * Digits only, at most 13.
 *
 * @example toPhoneDigits("+62 812-3456") // "628123456"
 */
export function toPhoneDigits(text: string) {
  return text.replace(/\D/g, "").slice(0, PHONE_MAX_DIGITS)
}

/**
 * A dash after every 4 digits, never at the end (so Backspace always removes a digit).
 *
 * @example formatPhone("081234567890") // "0812-3456-7890"
 * @example formatPhone("08123") // "0812-3"
 */
export function formatPhone(digits: string) {
  return digits.match(/\d{1,4}/g)?.join("-") ?? ""
}

/**
 * The phone field's error, or null when valid (dashes are ignored).
 *
 * @example getPhoneError("") // "Enter your phone number"
 * @example getPhoneError("0812") // "Enter at least 9 digits"
 */
export function getPhoneError(phone: string): string | null {
  const digitCount = phone.replace(/\D/g, "").length
  if (digitCount === 0) return "Enter your phone number"
  if (digitCount < PHONE_MIN_DIGITS) return `Enter at least ${PHONE_MIN_DIGITS} digits`
  return null
}

/**
 * The address field's error, or null when filled in (spaces alone do not count).
 *
 * @example getAddressError("  ") // "Enter your delivery address"
 */
export function getAddressError(address: string): string | null {
  return address.trim() === "" ? "Enter your delivery address" : null
}

/** Date (not passed), time slot, a valid phone and an address are all filled in. */
export function isDeliveryComplete(
  delivery: {
    date: Date | undefined
    timeSlotId: string | null
    phone: string
    address: string
  },
  now: Date
) {
  return (
    delivery.date !== undefined &&
    !isPastDate(delivery.date, now) &&
    delivery.timeSlotId !== null &&
    getPhoneError(delivery.phone) === null &&
    getAddressError(delivery.address) === null
  )
}

/** The API's `deliveryDate` format, e.g. "2024-10-08". */
const API_DATE_FORMAT = "yyyy-MM-dd"

/**
 * The day in local time; `toISOString()` would turn a late-night pick into the day before.
 *
 * @example toApiDeliveryDate(new Date(2026, 11, 8)) // "2026-12-08"
 */
export function toApiDeliveryDate(date: Date) {
  return format(date, API_DATE_FORMAT)
}

/** Reads back a `toApiDeliveryDate` day as local midnight; null when it is not one. */
export function parseApiDeliveryDate(text: string) {
  const date = parse(text, API_DATE_FORMAT, new Date())
  return isValid(date) ? date : null
}

/**
 * The API's `deliveryTime`: free text with the day and the slot.
 *
 * @example toApiDeliveryTime(new Date(2026, 11, 8), "11AM - 2PM") // "8 Dec 2026, 11AM - 2PM"
 */
export function toApiDeliveryTime(date: Date, timeSlotLabel: string) {
  return `${format(date, "d MMM yyyy")}, ${timeSlotLabel}`
}
