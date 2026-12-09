"use client"

import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"

import { toast } from "sonner"

import { updateCartBuyerIdentity } from "@/lib/api/cart/cart"
import { checkout } from "@/lib/api/checkout/checkout"
import { ApiError } from "@/lib/api/client"
import { getApiErrorDetails } from "@/lib/api/errors"
import { CHECKOUT_SUCCESS, LOGGED_OUT, LOGIN_TO_CHECKOUT, SOMETHING_WRONG } from "@/lib/messages"
import {
  isDeliveryComplete,
  parseApiDeliveryDate,
  toApiDeliveryDate,
  toApiDeliveryTime,
  toPhoneDigits,
} from "@/lib/delivery/delivery.utils"
import { DELIVERY_TIME_SLOTS } from "@/lib/mock/delivery"
import { useAuth } from "@/providers/AuthProvider/AuthProvider"
import { useCart } from "@/providers/CartProvider/CartProvider"
import { isCartOf } from "@/providers/CartProvider/CartProvider.account"
import { useDelivery } from "@/providers/DeliveryProvider/DeliveryProvider"

import { getLoginUrl, savePendingCheckout, takePendingCheckout } from "./CheckoutProvider.utils"

/** Delivery fields a code 3 error can name; shown under that field. */
export type CheckoutField = "deliveryDate" | "deliveryTime" | "phone"
const CHECKOUT_FIELDS: CheckoutField[] = ["deliveryDate", "deliveryTime", "phone"]

type DeliveryDetails = {
  date: Date | undefined
  timeSlotId: string | null
  phone: string
  address: string
}

type CheckoutContextValue = {
  /** From PROCEED until the API answers; the cart panel is locked meanwhile. */
  isCheckingOut: boolean
  /** An error the visitor can't fix in the form (500, 429, no network), shown as a popup. */
  popupMessage: string | null
  dismissPopup: () => void
  fieldErrors: Partial<Record<CheckoutField, string>>
  /** Logged in: places the order. Logged out: saves the details, goes to Login, then carries on. */
  proceedToCheckout: () => void
  clearFieldError: (field: CheckoutField) => void
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null)

type CheckoutProviderProps = {
  children: ReactNode
}

/**
 * Checkout for the whole site. A provider (not cart panel code) because "carry on after login"
 * must run on any page. Flow: ARCHITECTURE.md "Checkout".
 */
export function CheckoutProvider({ children }: CheckoutProviderProps) {
  const { customer, isLoggedIn, isLoading: isAuthLoading, accessToken, logout } = useAuth()
  const {
    cartId,
    isOpen: isCartOpen,
    isPending: isCartPending,
    openCart,
    closeCart,
    clearCart,
    buyer,
  } = useCart()
  const delivery = useDelivery()
  const router = useRouter()

  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [popupMessage, setPopupMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<CheckoutField, string>>>({})
  // Blocks a fast double click before the re-render disables the button.
  const isCheckingOutRef = useRef(false)

  // Old messages go away when the panel closes.
  const [wasCartOpen, setWasCartOpen] = useState(isCartOpen)
  if (isCartOpen !== wasCartOpen) {
    setWasCartOpen(isCartOpen)
    if (!isCartOpen) {
      setPopupMessage(null)
      setFieldErrors({})
    }
  }

  /** `isLoggedOut`: the logged out toast is up already, so the login hint is left out. */
  function continueAfterLogin(details: DeliveryDetails, isLoggedOut = false) {
    if (details.date && details.timeSlotId) {
      savePendingCheckout({
        deliveryDate: toApiDeliveryDate(details.date),
        timeSlotId: details.timeSlotId,
        phone: details.phone,
        address: details.address,
      })
    }
    closeCart()
    if (!isLoggedOut) toast(LOGIN_TO_CHECKOUT)
    router.push(getLoginUrl())
  }

  /** Takes the details as arguments: after login they are restored and used before a re-render. */
  async function placeOrder(details: DeliveryDetails) {
    if (isCheckingOutRef.current) return
    const { date, timeSlotId, phone } = details
    // The button is only enabled when all of these are there.
    if (!cartId || !accessToken || !date || !timeSlotId) return

    isCheckingOutRef.current = true
    setIsCheckingOut(true)
    setPopupMessage(null)
    setFieldErrors({})

    try {
      // Link the cart unless it already names this customer (by e-mail: the buyer has no id).
      const isAlreadyTheirs =
        customer !== null && buyer !== null && isCartOf({ buyer }, customer.email)
      if (!isAlreadyTheirs) await updateCartBuyerIdentity(cartId, accessToken)
      const slotLabel = DELIVERY_TIME_SLOTS.find((slot) => slot.id === timeSlotId)?.label
      // The API has no address field: it is checked in the form but not sent.
      const { message } = await checkout(
        {
          cartId,
          phone,
          deliveryDate: toApiDeliveryDate(date),
          deliveryTime: toApiDeliveryTime(date, slotLabel ?? timeSlotId),
        },
        accessToken
      )

      toast(message || CHECKOUT_SUCCESS)
      closeCart()
      clearCart()
      delivery.reset()
    } catch (error) {
      handleCheckoutError(error, details)
    } finally {
      isCheckingOutRef.current = false
      setIsCheckingOut(false)
    }
  }

  function handleCheckoutError(error: unknown, details: DeliveryDetails) {
    // Token no longer accepted: log in again; checkout carries on afterwards.
    if (error instanceof ApiError && (error.status === 401 || error.code === 6)) {
      toast(LOGGED_OUT)
      logout()
      continueAfterLogin(details, true)
      return
    }

    const errorDetails = getApiErrorDetails(error)
    const apiFieldErrors = errorDetails.fieldErrors
    const deliveryErrors: Partial<Record<CheckoutField, string>> = {}
    for (const field of CHECKOUT_FIELDS) {
      if (apiFieldErrors[field]) deliveryErrors[field] = apiFieldErrors[field]
    }
    if (Object.keys(deliveryErrors).length > 0) {
      setFieldErrors(deliveryErrors)
      return
    }

    // Anything else: popup (a code 3 about e.g. the cart id gets the general message).
    setPopupMessage(errorDetails.display === "popup" ? errorDetails.message : SOMETHING_WRONG)
  }

  // After login, carry on with a waiting checkout once the cart has synced. May start on /login
  // (the panel stays open). `usePathname()` here would stop prebuilding.
  const canContinue = isLoggedIn && !isAuthLoading && !isCartPending

  const continuePendingCheckout = useEffectEvent(() => {
    // Taken and deleted in one step, so it never runs twice.
    const pending = takePendingCheckout()
    if (!pending) return

    const restored: DeliveryDetails = {
      date: parseApiDeliveryDate(pending.deliveryDate) ?? undefined,
      timeSlotId: pending.timeSlotId,
      phone: toPhoneDigits(pending.phone),
      address: pending.address,
    }
    delivery.setDate(restored.date)
    delivery.setTimeSlotId(pending.timeSlotId)
    delivery.setPhone(restored.phone)
    delivery.setAddress(restored.address)
    openCart()

    // Not when the day has passed or the cart is gone: the visitor carries on by hand.
    if (cartId && isDeliveryComplete(restored, new Date())) void placeOrder(restored)
  })

  useEffect(() => {
    // Syncs with sessionStorage (outside React), so setting state here is on purpose.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (canContinue) continuePendingCheckout()
  }, [canContinue])

  const value: CheckoutContextValue = {
    isCheckingOut,
    popupMessage,
    dismissPopup: () => setPopupMessage(null),
    fieldErrors,
    proceedToCheckout: () => {
      const details = {
        date: delivery.date,
        timeSlotId: delivery.timeSlotId,
        phone: delivery.phone,
        address: delivery.address,
      }
      if (isLoggedIn) void placeOrder(details)
      else continueAfterLogin(details)
    },
    clearFieldError: (field) =>
      setFieldErrors((errors) => {
        const next = { ...errors }
        delete next[field]
        return next
      }),
  }

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>
}

export function useCheckout() {
  const checkoutState = useContext(CheckoutContext)
  if (!checkoutState) throw new Error("useCheckout must be used inside <CheckoutProvider>")
  return checkoutState
}
