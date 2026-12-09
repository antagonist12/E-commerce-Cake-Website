"use client"

import { useLayoutEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { TextField } from "@/components/TextField/TextField"
import { Button } from "@/components/ui/button"
import { getApiErrorDetails } from "@/lib/api/errors"
import {
  getFirstInvalidField,
  getLoginErrors,
  LOGIN_FIELDS,
  toFormFieldErrors,
  type LoginValues,
} from "@/lib/auth/validation.utils"
import { useAuth, useLeaveWhenLoggedIn } from "@/providers/AuthProvider/AuthProvider"

import { styles } from "./LoginScreen.styles"

/** API field name → Login field. */
const LOGIN_API_FIELDS: Record<string, keyof LoginValues> = { email: "email", password: "password" }

/**
 * A fresh form on every visit: Cache Components hides a page you leave (`<Activity>`) instead of
 * unmounting it, so the cleanup below changes the key.
 */
export function LoginForm() {
  const [formKey, setFormKey] = useState(0)
  useLeaveWhenLoggedIn()

  useLayoutEffect(() => {
    return () => setFormKey((key) => key + 1)
  }, [])

  return <LoginFormFields key={formKey} />
}

/**
 * LOGIN is always clickable: it shows every error and focuses the first wrong field. Behaviour:
 * DESIGN.md "Login and Register".
 */
function LoginFormFields() {
  const { login } = useAuth()
  const [values, setValues] = useState<LoginValues>({ email: "", password: "" })
  const [leftFields, setLeftFields] = useState<Partial<Record<keyof LoginValues, boolean>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiFieldErrors, setApiFieldErrors] = useState<Partial<Record<keyof LoginValues, string>>>(
    {}
  )
  const [formError, setFormError] = useState<string | null>(null)
  // 500, 429, no network: shown in a popup.
  const [popupMessage, setPopupMessage] = useState<string | null>(null)
  const inputRefs = useRef<Partial<Record<keyof LoginValues, HTMLInputElement | null>>>({})

  const errors = getLoginErrors(values)

  function setValue(field: keyof LoginValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setApiFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError(null)
  }

  /** The browser check wins over the API's message. */
  function errorFor(field: keyof LoginValues) {
    return (leftFields[field] ? errors[field] : null) ?? apiFieldErrors[field] ?? null
  }

  function markLeft(field: keyof LoginValues) {
    setLeftFields((current) => ({ ...current, [field]: true }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const firstInvalidField = getFirstInvalidField(errors, LOGIN_FIELDS)
    if (firstInvalidField) {
      setLeftFields({ email: true, password: true })
      inputRefs.current[firstInvalidField]?.focus()
      return
    }

    setIsSubmitting(true)
    setApiFieldErrors({})
    setFormError(null)
    try {
      await login(values.email.trim(), values.password)
      // Success: keep "Logging in..." until useLeaveWhenLoggedIn moves on.
    } catch (error) {
      const errorDetails = getApiErrorDetails(error)
      const fieldErrors = toFormFieldErrors(errorDetails.fieldErrors, LOGIN_API_FIELDS)
      if (errorDetails.display === "popup") setPopupMessage(errorDetails.message)
      else if (Object.keys(fieldErrors).length > 0) setApiFieldErrors(fieldErrors)
      else setFormError(errorDetails.message)
      setIsSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className={styles.form}>
      <TextField
        ref={(input) => {
          inputRefs.current.email = input
        }}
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
        ref={(input) => {
          inputRefs.current.password = input
        }}
        label="Password"
        type="password"
        placeholder="Enter password"
        autoComplete="current-password"
        value={values.password}
        onChange={(value) => setValue("password", value)}
        onBlur={() => markLeft("password")}
        error={errorFor("password")}
      />

      <div className={styles.passwordFooter}>
        {formError && (
          <p role="alert" className={styles.formError}>
            {formError}
          </p>
        )}
        {/* A "Coming soon" page: the API has no password reset yet. */}
        <Link href="/forgot-password" className={styles.forgotLink}>
          Forgot Password
        </Link>
      </div>

      <Button type="submit" variant="primary" size="cta-sm" disabled={isSubmitting}>
        {isSubmitting ? "Logging in..." : "Login"}
      </Button>

      {/* Mounted only while there is an error, so each error opens a fresh popup. */}
      {popupMessage && (
        <ApiErrorDialog
          message={popupMessage}
          canTryAgain={false}
          onClose={() => setPopupMessage(null)}
        />
      )}
    </form>
  )
}
