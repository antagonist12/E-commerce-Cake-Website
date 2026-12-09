"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

type DeliveryContextValue = {
  /** The day picked in the calendar; undefined until one is picked. */
  date: Date | undefined
  /** Id of the picked slot from `DELIVERY_TIME_SLOTS`; null until one is picked. */
  timeSlotId: string | null
  /**
   * The phone number, digits only (e.g. "081234567890"). The field shows it with dashes
   * (`formatPhone`); checked with `getPhoneError`. Sent to the API and kept for Login as is.
   */
  phone: string
  /** Where to deliver. Only checked in the form: the checkout API has no address field. */
  address: string
  setDate: (date: Date | undefined) => void
  setTimeSlotId: (id: string) => void
  setPhone: (phone: string) => void
  setAddress: (address: string) => void
  /** Empties all four fields (after a successful checkout). */
  reset: () => void
}

const DeliveryContext = createContext<DeliveryContextValue | null>(null)

type DeliveryProviderProps = {
  children: ReactNode
}

/**
 * The delivery choices (date, time slot, phone, address) for the whole site, next to the cart. Kept here,
 * not in the cart panel, so closing the panel does not lose them; checkout reads them through
 * `useDelivery()`.
 *
 * Sent to the API only at checkout (`CheckoutProvider`). Not saved between visits, except
 * through Login when a guest checks out.
 */
export function DeliveryProvider({ children }: DeliveryProviderProps) {
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [timeSlotId, setTimeSlotId] = useState<string | null>(null)
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")

  const value: DeliveryContextValue = {
    date,
    timeSlotId,
    phone,
    address,
    setDate,
    setTimeSlotId,
    setPhone,
    setAddress,
    reset: () => {
      setDate(undefined)
      setTimeSlotId(null)
      setPhone("")
      setAddress("")
    },
  }

  return <DeliveryContext.Provider value={value}>{children}</DeliveryContext.Provider>
}

/** The shared delivery choices. Only works inside <DeliveryProvider> (the root layout). */
export function useDelivery() {
  const delivery = useContext(DeliveryContext)
  if (!delivery) throw new Error("useDelivery must be used inside <DeliveryProvider>")
  return delivery
}
