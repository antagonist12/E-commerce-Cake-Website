import { format, isValid, parse, startOfDay } from "date-fns"

/** Fewest and most digits a phone number may have (e.g. "08123456789" up to "0812345678901"). */
const PHONE_MIN_DIGITS = 9
const PHONE_MAX_DIGITS = 13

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
 * Keeps only the digits of what was typed or pasted, at most 13. Letters, "+", spaces, dots,
 * brackets and our own dashes all go.
 *
 * @example
 * toPhoneDigits("+62 812-3456") // "628123456"
 * toPhoneDigits("0812abc") // "0812"
 */
export function toPhoneDigits(text: string) {
  return text.replace(/\D/g, "").slice(0, PHONE_MAX_DIGITS)
}

/**
 * The digits as the field shows them: a dash after every 4 digits. No dash at the end, so
 * Backspace at the end always removes a digit.
 *
 * @example
 * formatPhone("081234567890") // "0812-3456-7890"
 * formatPhone("08123") // "0812-3"
 * formatPhone("0812") // "0812"
 */
export function formatPhone(digits: string) {
  return digits.match(/\d{1,4}/g)?.join("-") ?? ""
}

/**
 * Why a phone number is not valid, or null when it is. The number is kept as digits only (see
 * `toPhoneDigits`); dashes in the text are ignored. At least 9 digits; the field itself stops
 * at 13.
 *
 * @example
 * getPhoneError("081234567890") // null
 * getPhoneError("0812-3456-7890") // null
 * getPhoneError("") // "Enter your phone number"
 * getPhoneError("0812") // "Enter at least 9 digits"
 */
export function getPhoneError(phone: string): string | null {
  const digitCount = phone.replace(/\D/g, "").length
  if (digitCount === 0) return "Enter your phone number"
  if (digitCount < PHONE_MIN_DIGITS) return `Enter at least ${PHONE_MIN_DIGITS} digits`
  return null
}

/**
 * True when a date that has not passed yet, a time slot and a valid phone number are all filled
 * in. A date picked yesterday no longer counts.
 *
 * @example
 * isDeliveryComplete(
 *   { date: new Date("2025-12-23"), timeSlotId: "11-14", phone: "081234567890" },
 *   new Date("2025-12-24T10:00")
 * ) // false (the date has passed)
 */
export function isDeliveryComplete(
  delivery: {
    date: Date | undefined
    timeSlotId: string | null
    phone: string
  },
  now: Date
) {
  return (
    delivery.date !== undefined &&
    !isPastDate(delivery.date, now) &&
    delivery.timeSlotId !== null &&
    getPhoneError(delivery.phone) === null
  )
}

/** How checkout sends the day: year-month-day, as the API docs show ("2024-10-08"). */
const API_DATE_FORMAT = "yyyy-MM-dd"

/**
 * The day for the API, from the visitor's own calendar. date-fns `format` uses the local time,
 * so a day picked late at night stays that day (`toISOString()` would turn it into UTC and could
 * give the day before).
 *
 * @example
 * toApiDeliveryDate(new Date(2026, 11, 8)) // "2026-12-08"
 */
export function toApiDeliveryDate(date: Date) {
  return format(date, API_DATE_FORMAT)
}

/**
 * Reads back a day saved with `toApiDeliveryDate`, as local midnight. Null when the text is not
 * such a date (e.g. edited by hand in the browser storage).
 *
 * @example
 * parseApiDeliveryDate("2026-12-08") // 8 Dec 2026, 00:00 local time
 * parseApiDeliveryDate("tomorrow") // null
 */
export function parseApiDeliveryDate(text: string) {
  const date = parse(text, API_DATE_FORMAT, new Date())
  return isValid(date) ? date : null
}

/**
 * The day and time slot as one readable text, for the API's `deliveryTime`.
 *
 * @example
 * toApiDeliveryTime(new Date(2026, 11, 8), "11AM - 2PM") // "8 Dec 2026, 11AM - 2PM"
 */
export function toApiDeliveryTime(date: Date, timeSlotLabel: string) {
  return `${format(date, "d MMM yyyy")}, ${timeSlotLabel}`
}
