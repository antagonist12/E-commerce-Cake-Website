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
import { getApiErrorDetails, LOGGED_OUT, SOMETHING_WRONG } from "@/lib/api/errors"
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

/** Shown when the API sends no message of its own (the text the API docs give). */
const SUCCESS_FALLBACK = "Checkout has successfully!"

/** Delivery fields the API can name in a code 3 error, shown under the matching field. */
export type CheckoutField = "deliveryDate" | "deliveryTime" | "phone"
const CHECKOUT_FIELDS: CheckoutField[] = ["deliveryDate", "deliveryTime", "phone"]

/** The delivery details one checkout uses. */
type DeliveryDetails = {
  date: Date | undefined
  timeSlotId: string | null
  phone: string
}

type CheckoutContextValue = {
  /** True from PROCEED until the API answers. The cart panel is locked meanwhile. */
  isCheckingOut: boolean
  /**
   * An error the visitor can't fix in the form (500, 429, no network), shown by the cart panel
   * as a popup with CLOSE; null when there is none. The delivery details stay, so PROCEED can be
   * pressed again.
   */
  popupMessage: string | null
  /** Closes that popup. */
  dismissPopup: () => void
  /** The API's message per delivery field, e.g. { phone: "Phone is Required!" }. */
  fieldErrors: Partial<Record<CheckoutField, string>>
  /**
   * PROCEED TO CHECKOUT. Logged in: places the order now. Logged out: keeps the delivery details
   * for later and goes to Login; the order is placed by itself after logging in.
   */
  proceedToCheckout: () => void
  /** Hides one field's message once the visitor changes that field. */
  clearFieldError: (field: CheckoutField) => void
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null)

type CheckoutProviderProps = {
  children: ReactNode
}

/**
 * Checkout for the whole site. It is a provider (inside Auth, Cart and Delivery in the root
 * layout) rather than code in the cart panel because it needs all three of them, and because
 * the "carry on after login" step must run on whatever page the visitor lands on, even before
 * the cart panel is opened. That step also waits for the cart to follow the new login (restore,
 * link or merge: `isPending` stays true until it is done). The panel and the Delivery view read
 * it through `useCheckout()`.
 *
 * `placeOrder` is the one checkout flow:
 * 1. link the cart to the customer (POST /update-cart-buyer-identity), only when the cart does not
 *    already name them
 * 2. place the order (POST /checkout)
 * 3. success: toast, close the panel, forget the cart, empty the delivery fields
 * 4. failure: field messages (code 3), toast + log out + Login (401 / code 6), or a popup with
 *    CLOSE (429, 500, no network, anything else)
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
  // Blocks a second checkout before the re-render that disables the button (fast double click).
  const isCheckingOutRef = useRef(false)

  // Old messages go away when the panel closes, so they are not shown again next time.
  const [wasCartOpen, setWasCartOpen] = useState(isCartOpen)
  if (isCartOpen !== wasCartOpen) {
    setWasCartOpen(isCartOpen)
    if (!isCartOpen) {
      setPopupMessage(null)
      setFieldErrors({})
    }
  }

  /** Keeps the delivery details in this tab and goes to Login, which comes back to this page. */
  function continueAfterLogin(details: DeliveryDetails) {
    if (details.date && details.timeSlotId) {
      savePendingCheckout({
        deliveryDate: toApiDeliveryDate(details.date),
        timeSlotId: details.timeSlotId,
        phone: details.phone,
      })
    }
    closeCart()
    router.push(getLoginUrl())
  }

  /**
   * The checkout flow (see the comment on CheckoutProvider). Takes the details as arguments,
   * because after login they are restored and used in the same step, before a re-render.
   */
  async function placeOrder(details: DeliveryDetails) {
    if (isCheckingOutRef.current) return
    const { date, timeSlotId, phone } = details
    // The button is only enabled with a cart, a login and complete details, so these are there.
    if (!cartId || !accessToken || !date || !timeSlotId) return

    isCheckingOutRef.current = true
    setIsCheckingOut(true)
    setPopupMessage(null)
    setFieldErrors({})

    try {
      // Checkout needs to know who is buying. The cart is linked to the customer first, unless
      // it already names them (by e-mail: the cart's buyer has no customer id). A missing buyer
      // (guest cart, or the API left it out) is linked.
      const isAlreadyTheirs =
        customer !== null && buyer !== null && isCartOf({ buyer }, customer.email)
      if (!isAlreadyTheirs) await updateCartBuyerIdentity(cartId, accessToken)
      const slotLabel = DELIVERY_TIME_SLOTS.find((slot) => slot.id === timeSlotId)?.label
      const { message } = await checkout(
        {
          cartId,
          phone,
          deliveryDate: toApiDeliveryDate(date),
          deliveryTime: toApiDeliveryTime(date, slotLabel ?? timeSlotId),
        },
        accessToken
      )

      toast(message || SUCCESS_FALLBACK)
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
    // The token is no longer accepted: log out and log in again. The details are kept, so the
    // checkout carries on by itself after that login.
    if (error instanceof ApiError && (error.status === 401 || error.code === 6)) {
      // Said first, so the jump to Login does not come out of nowhere.
      toast(LOGGED_OUT)
      logout()
      continueAfterLogin(details)
      return
    }

    // Code 3 naming a delivery field: the message goes under that field.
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

    // Anything else goes to the popup: 429 / 500 / no network with their own text, and a code 3
    // about something the visitor can't change here (e.g. the cart id) as the general message.
    setPopupMessage(errorDetails.display === "popup" ? errorDetails.message : SOMETHING_WRONG)
  }

  // After Login / Register: carry on with a checkout that was waiting for it. Runs once the login
  // is known and the saved cart has loaded. It may start while Login is still on screen; that is
  // fine, because Login then sends the visitor back (`?redirect=`) and the panel lives in the
  // root layout, so it stays open across that page change. (Waiting for the page change would
  // need `usePathname()` here, which stops Next from prebuilding the product pages.)
  const canContinue = isLoggedIn && !isAuthLoading && !isCartPending

  // An effect event: reads the latest cart, token and delivery when it runs, without making the
  // effect below run again every time they change.
  const continuePendingCheckout = useEffectEvent(() => {
    // Taken and deleted in one step, so it can never run twice.
    const pending = takePendingCheckout()
    if (!pending) return

    const restored: DeliveryDetails = {
      date: parseApiDeliveryDate(pending.deliveryDate) ?? undefined,
      timeSlotId: pending.timeSlotId,
      // Saved as digits already; cleaned again in case the note was edited by hand.
      phone: toPhoneDigits(pending.phone),
    }
    delivery.setDate(restored.date)
    delivery.setTimeSlotId(pending.timeSlotId)
    delivery.setPhone(restored.phone)
    openCart()

    // Places the order without a click. Not when the details no longer work (e.g. the day has
    // passed) or the cart is gone: then the visitor sees the panel and carries on by hand.
    if (cartId && isDeliveryComplete(restored, new Date())) void placeOrder(restored)
  })

  useEffect(() => {
    // This effect syncs with sessionStorage (outside React): it reads the saved note once the
    // login is ready, then fills in the delivery fields and opens the panel. Setting state here
    // is on purpose, same as the page-load effects in CartProvider and AuthProvider.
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

/** Checkout state and actions. Only works inside <CheckoutProvider> (the root layout). */
export function useCheckout() {
  const checkoutState = useContext(CheckoutContext)
  if (!checkoutState) throw new Error("useCheckout must be used inside <CheckoutProvider>")
  return checkoutState
}
