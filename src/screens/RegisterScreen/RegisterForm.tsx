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

/** API field name (snake_case) → form field. */
const REGISTER_API_FIELDS: Record<string, keyof RegisterValues> = {
  email: "email",
  password: "password",
  first_name: "firstName",
  last_name: "lastName",
}

/**
 * A fresh form on every visit: Cache Components hides a page you leave (`<Activity>`) instead of
 * unmounting it, so the cleanup below changes the key.
 */
export function RegisterForm() {
  const [formKey, setFormKey] = useState(0)
  useLeaveWhenLoggedIn()

  useLayoutEffect(() => {
    return () => setFormKey((key) => key + 1)
  }, [])

  return <RegisterFormFields key={formKey} />
}

/**
 * Errors show once a field is left; REGISTER stays disabled until all are fine. The API logs the
 * new customer in, then `useLeaveWhenLoggedIn` moves on. See DESIGN.md "Login and Register".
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
  // Not sent: /register has no field for it.
  const [wantsPromotions, setWantsPromotions] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiFieldErrors, setApiFieldErrors] = useState<
    Partial<Record<keyof RegisterValues, string>>
  >({})
  const [formError, setFormError] = useState<string | null>(null)
  // 500, 429, no network: shown in a popup.
  const [popupMessage, setPopupMessage] = useState<string | null>(null)

  const errors = getRegisterErrors(values)
  const canSubmit = isFormValid(errors) && !isSubmitting

  function setValue(field: keyof RegisterValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setApiFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError(null)
  }

  function markLeft(field: keyof RegisterValues) {
    setLeftFields((current) => ({ ...current, [field]: true }))
  }

  /** The browser check wins over the API's message. */
  function errorFor(field: keyof RegisterValues) {
    return (leftFields[field] ? browserErrorFor(field) : null) ?? apiFieldErrors[field] ?? null
  }

  /** A typed password that breaks a rule shows no message: the checklist already does. */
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
      // Success: keep "Creating account..." until useLeaveWhenLoggedIn moves on.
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

      {formError && (
        <p role="alert" className={styles.formError}>
          {formError}
        </p>
      )}

      <Button type="submit" variant="primary" size="cta-sm" disabled={!canSubmit}>
        {isSubmitting ? "Creating account..." : "Register"}
      </Button>

      {/* Mounted only while there is an error, so each error opens a fresh popup. */}
      {popupMessage && (
        <ApiErrorDialog
          message={popupMessage}
          canTryAgain={false}
          onClose={() => setPopupMessage(null)}
        />
      )}

      <p className={styles.terms}>
        {/* "Coming soon" pages, in a new tab so what was typed here is not lost. */}
        By signing up, you agree to our{" "}
        <Link href="/terms" target="_blank" rel="noopener" className={styles.termsLink}>
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" target="_blank" rel="noopener" className={styles.termsLink}>
          Privacy Policy
        </Link>
      </p>
    </form>
  )
}

type PasswordRulesProps = {
  password: string
}

/** Live password checklist (not in Figma, see DESIGN.md "Login and Register"). */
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

function PasswordRuleIcon({ state }: PasswordRuleIconProps) {
  if (state === "met") return <CheckIcon aria-hidden className={styles.passwordRuleIcon} />
  if (state === "notMet") return <XIcon aria-hidden className={styles.passwordRuleIcon} />
  return <DotIcon aria-hidden className={styles.passwordRuleIcon} />
}
