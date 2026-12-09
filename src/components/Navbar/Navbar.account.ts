import { toast } from "sonner"

import { ACCOUNT_LINK } from "@/config/site"
import type { Customer } from "@/lib/auth/auth.types"
import { LOGGED_OUT_BY_VISITOR } from "@/lib/messages"
import { useAuth } from "@/providers/AuthProvider/AuthProvider"

/** The toast is here, not in `AuthProvider.logout()`, so an automatic logout shows no message. */
export function useLogOutWithMessage() {
  const { logout } = useAuth()

  return () => {
    logout()
    toast(LOGGED_OUT_BY_VISITOR)
  }
}

export function getDisplayName(customer: Customer) {
  const fullName = `${customer.firstName} ${customer.lastName}`.trim()
  return customer.displayName.trim() || fullName || ACCOUNT_LINK.label
}

/** "AF" for Ayu Fitri; one letter when there is no last name. */
export function getInitials(customer: Customer) {
  const first = customer.firstName.trim()
  const last = customer.lastName.trim()
  if (first || last) return `${firstLetter(first)}${firstLetter(last)}`

  // No separate names: use the first and last word of the display name.
  const words = getDisplayName(customer).split(/\s+/).filter(Boolean)
  return words.length > 1
    ? `${firstLetter(words[0])}${firstLetter(words[words.length - 1])}`
    : firstLetter(words[0] ?? "")
}

function firstLetter(text: string) {
  return (Array.from(text)[0] ?? "").toUpperCase()
}
