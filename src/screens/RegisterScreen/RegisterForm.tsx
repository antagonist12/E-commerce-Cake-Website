"use client"

import { useId, useLayoutEffect, useState, type FormEvent } from "react"
import Link from "next/link"

import { CheckIcon, DotIcon, XIcon } from "lucide-react"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { TextField } from "@/components/TextField/TextField"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { getApiErrorDetails } from "@/lib/api/errors"
import {
  getRegisterErrors,
  isFormValid,
  PASSWORD_RULES,
  toFormFieldErrors,
  type RegisterValues,
} from "@/lib/auth/validation.utils"
import { cn } from "@/lib/utils"
import { useAuth, useLeaveWhenLoggedIn } from "@/providers/AuthProvider/AuthProvider"

import { styles } from "./RegisterScreen.styles"

/** API field name → Register field (the API uses snake_case for the names). */
const REGISTER_API_FIELDS: Record<string, keyof RegisterValues> = {
  email: "email",
  password: "password",
  first_name: "firstName",
  last_name: "lastName",
}

/**
 * Starts the Register form fresh on every visit, same as Login.
 *
 * With Cache Components, Next.js hides a page you leave (React `<Activity>`) instead of
 * unmounting it, so its old state would come back. When the page gets hidden, the cleanup below
 * changes the key, so the form (values, errors, tick box, password shown or hidden) is new when
 * you come back.
 */
export function RegisterForm() {
  const [formKey, setFormKey] = useState(0)
  // Once logged in (registering logs in, or already before opening the page): go to ?redirect=
  // or Home.
  useLeaveWhenLoggedIn()

  useLayoutEffect(() => {
    return () => setFormKey((key) => key + 1)
  }, [])

  return <RegisterFormFields key={formKey} />
}

/**
 * The Register form. It is a client component because it keeps what is typed and checks it as
 * you go. An error shows once its field has been left; REGISTER stays disabled until every
 * field is fine. The promotions tick box is optional.
 *
 * REGISTER sends the fields to the API (the button reads "Creating account..."). The API logs
 * the new customer in right away, and `useLeaveWhenLoggedIn` moves on. On failure the API's
 * message shows under the field it names ("E-mail already taken" under Email), otherwise just
 * above REGISTER. Editing a field hides the API message again.
 */
function RegisterFormFields() {
  const { register } = useAuth()
  const promotionsId = useId()
  const [values, setValues] = useState<RegisterValues>({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  })
  const [leftFields, setLeftFields] = useState<Partial<Record<keyof RegisterValues, boolean>>>({})
  // Shown, but not sent: the API's /register has no field for it.
  const [wantsPromotions, setWantsPromotions] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Messages from the API after REGISTER: per field, and one for the whole form.
  const [apiFieldErrors, setApiFieldErrors] = useState<
    Partial<Record<keyof RegisterValues, string>>
  >({})
  const [formError, setFormError] = useState<string | null>(null)
  // An error the visitor can't fix here (500, 429, no network): shown in a popup instead.
  const [popupMessage, setPopupMessage] = useState<string | null>(null)

  const errors = getRegisterErrors(values)
  const canSubmit = isFormValid(errors) && !isSubmitting

  function setValue(field: keyof RegisterValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    // The visitor is fixing it: hide the API's message for this field and the form message.
    setApiFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError(null)
  }

  function markLeft(field: keyof RegisterValues) {
    setLeftFields((current) => ({ ...current, [field]: true }))
  }

  /** The browser check's message wins; otherwise the API's message from the last REGISTER. */
  function errorFor(field: keyof RegisterValues) {
    return (leftFields[field] ? browserErrorFor(field) : null) ?? apiFieldErrors[field] ?? null
  }

  /**
   * The browser check's message for a field. For a password that is typed but breaks a rule
   * the message is left out: the checklist under the field already shows which rule (REGISTER
   * still stays disabled). "Enter a password" for an empty field still shows.
   */
  function browserErrorFor(field: keyof RegisterValues) {
    if (field === "password" && values.password) return null
    return errors[field]
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) return

    setIsSubmitting(true)
    setApiFieldErrors({})
    setFormError(null)
    try {
      await register({
        email: values.email.trim(),
        password: values.password,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
      })
      // Success: the button keeps "Creating account..." until useLeaveWhenLoggedIn moves on.
    } catch (error) {
      const errorDetails = getApiErrorDetails(error)
      const fieldErrors = toFormFieldErrors(errorDetails.fieldErrors, REGISTER_API_FIELDS)
      if (errorDetails.display === "popup") setPopupMessage(errorDetails.message)
      else if (Object.keys(fieldErrors).length > 0) setApiFieldErrors(fieldErrors)
      else setFormError(errorDetails.message)
      setIsSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className={styles.form}>
      <TextField
        label="Email"
        type="email"
        placeholder="Enter email"
        autoComplete="email"
        value={values.email}
        onChange={(value) => setValue("email", value)}
        onBlur={() => markLeft("email")}
        error={errorFor("email")}
      />
      <TextField
        label="Create Password"
        type="password"
        placeholder="Enter password"
        autoComplete="new-password"
        value={values.password}
        onChange={(value) => setValue("password", value)}
        onBlur={() => markLeft("password")}
        error={errorFor("password")}
        hint={<PasswordRules password={values.password} />}
      />

      <div className={cn(styles.nameRow, styles.nameRowDesktop)}>
        <TextField
          label="First Name"
          placeholder="Enter first name"
          autoComplete="given-name"
          value={values.firstName}
          onChange={(value) => setValue("firstName", value)}
          onBlur={() => markLeft("firstName")}
          error={errorFor("firstName")}
        />
        <TextField
          label="Last Name"
          placeholder="Enter last name"
          autoComplete="family-name"
          value={values.lastName}
          onChange={(value) => setValue("lastName", value)}
          onBlur={() => markLeft("lastName")}
          error={errorFor("lastName")}
        />
      </div>

      <div className={styles.promotionsRow}>
        <Checkbox
          id={promotionsId}
          checked={wantsPromotions}
          variant="square"
          onCheckedChange={(checked) => setWantsPromotions(checked === true)}
        />
        <Label htmlFor={promotionsId} className={styles.promotionsLabel}>
          Send me latest info & promotions about Union Bakery
        </Label>
      </div>

      {/* Same spot as on Login: the last thing before the button, where the visitor is looking. */}
      {formError && (
        <p role="alert" className={styles.formError}>
          {formError}
        </p>
      )}

      <Button type="submit" variant="primary" size="cta-sm" disabled={!canSubmit}>
        {isSubmitting ? "Creating account..." : "Register"}
      </Button>

      {/* Mounted only while there is an error, so every new error opens a fresh popup. CLOSE
          only: the visitor presses the button again when ready. */}
      {popupMessage && (
        <ApiErrorDialog
          message={popupMessage}
          canTryAgain={false}
          onClose={() => setPopupMessage(null)}
        />
      )}

      <p className={styles.terms}>
        By signing up, you agree to our{" "}
        {/* PLACEHOLDER links: no Terms or Privacy page planned (same as the footer). */}
        <Link href="#" className={styles.termsLink}>
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="#" className={styles.termsLink}>
          Privacy Policy
        </Link>
      </p>
    </form>
  )
}

type PasswordRulesProps = {
  password: string
}

/**
 * "Password must contain:" with one line per rule in `PASSWORD_RULES`, checked on every key
 * press (not in Figma, Adit's request).
 * - Nothing typed yet: grey dots, as in Figma, so the form does not start out red.
 * - Typed: each rule shows a green check when met, a red cross when not.
 * Screen readers hear "met" or "not met" after each rule.
 */
function PasswordRules({ password }: PasswordRulesProps) {
  return (
    <>
      <p>Password must contain:</p>
      <ul className={styles.passwordRules}>
        {PASSWORD_RULES.map((rule) => {
          const isMet = rule.isMet(password)
          const state = !password ? "empty" : isMet ? "met" : "notMet"

          return (
            <li key={rule.label} className={styles.passwordRule({ state })}>
              <PasswordRuleIcon state={state} />
              {rule.label}
              <span className={styles.srOnly}>{isMet ? " (met)" : " (not met)"}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}

type PasswordRuleIconProps = {
  state: "empty" | "met" | "notMet"
}

/** Dot before anything is typed, check when the rule is met, cross when it is not. */
function PasswordRuleIcon({ state }: PasswordRuleIconProps) {
  if (state === "met") return <CheckIcon aria-hidden className={styles.passwordRuleIcon} />
  if (state === "notMet") return <XIcon aria-hidden className={styles.passwordRuleIcon} />
  return <DotIcon aria-hidden className={styles.passwordRuleIcon} />
}
