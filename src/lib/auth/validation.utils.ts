/** Login and Register form checks. Each `get...Error` returns the message, or null when fine. */

/** From Figma "Password must contain", plus "letters and numbers only" (see DESIGN.md). */
export const PASSWORD_RULES: { label: string; isMet: (password: string) => boolean }[] = [
  { label: "8 characters", isMet: (password) => password.length >= 8 },
  {
    label: "Upper and lower case",
    isMet: (password) => /[a-z]/.test(password) && /[A-Z]/.test(password),
  },
  { label: "Number", isMet: (password) => /\d/.test(password) },
  {
    label: "Letters and numbers only",
    isMet: (password) => /^[A-Za-z0-9]+$/.test(password),
  },
]

/** @example getEmailError("jane@") // "Enter a valid email" */
export function getEmailError(email: string) {
  const trimmed = email.trim()
  if (!trimmed) return "Enter your email"
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "Enter a valid email"
  return null
}

export function getRequiredError(value: string, fieldName: string) {
  return value.trim() ? null : `Enter your ${fieldName}`
}

/** Only "filled in", so older passwords that break the new rules still log in. */
export function getLoginPasswordError(password: string) {
  return password ? null : "Enter your password"
}

/** Register: every rule in `PASSWORD_RULES` must be met. */
export function getNewPasswordError(password: string) {
  if (!password) return "Enter a password"
  if (!PASSWORD_RULES.every((rule) => rule.isMet(password))) {
    return "Password must have 8 characters, upper and lower case, a number, and only letters and numbers"
  }
  return null
}

export type LoginValues = { email: string; password: string }

/** In page order, to focus the first wrong one. */
export const LOGIN_FIELDS: (keyof LoginValues)[] = ["email", "password"]

export function getLoginErrors(values: LoginValues): Record<keyof LoginValues, string | null> {
  return {
    email: getEmailError(values.email),
    password: getLoginPasswordError(values.password),
  }
}

/**
 * Letters only (accented too) with spaces between words.
 *
 * @example getNameError("Siti Nur", "first name") // null
 * @example getNameError("Budi2", "first name") // "First name can only contain letters"
 */
export function getNameError(value: string, fieldName: "first name" | "last name") {
  const required = getRequiredError(value, fieldName)
  if (required) return required
  // \p{L} = a letter in any language (needs the "u" flag).
  if (!/^\p{L}+(?: +\p{L}+)*$/u.test(value.trim())) {
    return `${fieldName[0].toUpperCase()}${fieldName.slice(1)} can only contain letters`
  }
  return null
}

export type RegisterValues = {
  email: string
  password: string
  firstName: string
  lastName: string
}

export function getRegisterErrors(
  values: RegisterValues
): Record<keyof RegisterValues, string | null> {
  return {
    email: getEmailError(values.email),
    password: getNewPasswordError(values.password),
    firstName: getNameError(values.firstName, "first name"),
    lastName: getNameError(values.lastName, "last name"),
  }
}

export function getFirstInvalidField<Field extends string>(
  errors: Record<Field, string | null>,
  fieldOrder: Field[]
) {
  return fieldOrder.find((field) => errors[field] !== null)
}

export function isFormValid(errors: Record<string, string | null>) {
  return Object.values(errors).every((error) => error === null)
}

/**
 * Keeps the API field messages this form has, renamed to the form's field names.
 *
 * @example toFormFieldErrors({ first_name: "Required!" }, { first_name: "firstName" })
 * // { firstName: "Required!" }
 */
export function toFormFieldErrors<Field extends string>(
  apiFieldErrors: Record<string, string>,
  fieldNames: Record<string, Field>
): Partial<Record<Field, string>> {
  const formErrors: Partial<Record<Field, string>> = {}
  for (const [apiField, message] of Object.entries(apiFieldErrors)) {
    const field = fieldNames[apiField]
    if (field) formErrors[field] = message
  }
  return formErrors
}
