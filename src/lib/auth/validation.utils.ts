/**
 * Form checks for Login and Register, run in the browser before anything is sent.
 * Each `get...Error` returns the message to show, or null when the value is fine.
 */

/**
 * What a new password needs (Figma "Register": "Password must contain"). The API docs give no
 * rules of their own, so these come from the design. "Letters and numbers only" is Adit's rule
 * (not in Figma): no symbols and no spaces. Only checked on Register, so older passwords with
 * symbols can still log in.
 */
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

/**
 * @example
 * getEmailError("") // "Enter your email"
 * getEmailError("jane@") // "Enter a valid email"
 * getEmailError("jane@example.com") // null
 */
export function getEmailError(email: string) {
  const trimmed = email.trim()
  if (!trimmed) return "Enter your email"
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "Enter a valid email"
  return null
}

/**
 * For any field that only has to be filled in.
 *
 * @example
 * getRequiredError("  ", "first name") // "Enter your first name"
 */
export function getRequiredError(value: string, fieldName: string) {
  return value.trim() ? null : `Enter your ${fieldName}`
}

/**
 * Password on Login: only has to be filled in. The rules for new passwords are not checked
 * here, so an older account with a different password can still log in.
 */
export function getLoginPasswordError(password: string) {
  return password ? null : "Enter your password"
}

/**
 * Password on Register: filled in and meeting every rule in `PASSWORD_RULES`. The form uses it to
 * allow REGISTER; it shows only "Enter a password", because the checklist under the field
 * already shows which rule is missing.
 *
 * @example
 * getNewPasswordError("cake") // "Password must have 8 characters, upper and lower case, a number, and only letters and numbers"
 * getNewPasswordError("Cake1234!") // same message (symbol)
 * getNewPasswordError("Cake1234") // null
 */
export function getNewPasswordError(password: string) {
  if (!password) return "Enter a password"
  if (!PASSWORD_RULES.every((rule) => rule.isMet(password))) {
    return "Password must have 8 characters, upper and lower case, a number, and only letters and numbers"
  }
  return null
}

export type LoginValues = { email: string; password: string }

/** Login fields in the order they appear on the page (to find the first wrong one). */
export const LOGIN_FIELDS: (keyof LoginValues)[] = ["email", "password"]

/** Every Login field's error (null = fine). */
export function getLoginErrors(values: LoginValues): Record<keyof LoginValues, string | null> {
  return {
    email: getEmailError(values.email),
    password: getLoginPasswordError(values.password),
  }
}

/**
 * First or last name on Register: filled in, and only letters (accented letters too, e.g. "Ç",
 * "é") with single or multiple spaces between words (e.g. "Siti Nur"). No numbers or symbols.
 *
 * @example
 * getNameError("", "first name") // "Enter your first name"
 * getNameError("Siti Nur", "first name") // null
 * getNameError("Zoë", "last name") // null
 * getNameError("Budi2", "first name") // "First name can only contain letters"
 * getNameError("Anne-Marie", "first name") // "First name can only contain letters"
 */
export function getNameError(value: string, fieldName: "first name" | "last name") {
  const required = getRequiredError(value, fieldName)
  if (required) return required
  // \p{L} = any letter in any language (needs the "u" flag). Words split by spaces.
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

/** Every Register field's error (null = fine). The API needs all four fields. */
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

/**
 * The first field, in page order, that has an error; undefined when all are fine.
 *
 * @example
 * getFirstInvalidField({ email: null, password: "Enter your password" }, LOGIN_FIELDS)
 * // "password"
 */
export function getFirstInvalidField<Field extends string>(
  errors: Record<Field, string | null>,
  fieldOrder: Field[]
) {
  return fieldOrder.find((field) => errors[field] !== null)
}

/** True when no field has an error, so the form can be sent. */
export function isFormValid(errors: Record<string, string | null>) {
  return Object.values(errors).every((error) => error === null)
}

/**
 * Picks the API's field messages that belong to this form and renames them to the form's field
 * names (the API says "first_name", the form says "firstName"). Messages for other fields are
 * left out.
 *
 * @example
 * toFormFieldErrors({ first_name: "First Name Required!" }, { first_name: "firstName" })
 * // { firstName: "First Name Required!" }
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
