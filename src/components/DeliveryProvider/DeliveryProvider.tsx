"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

type DeliveryContextValue = {
  /** The day picked in the calendar; undefined until one is picked. */
  date: Date | undefined
  /** Id of the picked slot from `DELIVERY_TIME_SLOTS`; null until one is picked. */
  timeSlotId: string | null
  /** The phone number as typed (checked with `getPhoneError`). */
  phone: string
  setDate: (date: Date | undefined) => void
  setTimeSlotId: (id: string) => void
  setPhone: (phone: string) => void
}

const DeliveryContext = createContext<DeliveryContextValue | null>(null)

type DeliveryProviderProps = {
  children: ReactNode
}

/**
 * Holds the delivery choices (date, time slot, phone number) for the whole site, next to the
 * cart. Kept here and not inside the cart panel, so closing the panel does not lose them and
 * checkout can read them later through `useDelivery()`.
 *
 * Local only for now: nothing is sent to the API or saved between visits yet.
 */
export function DeliveryProvider({ children }: DeliveryProviderProps) {
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [timeSlotId, setTimeSlotId] = useState<string | null>(null)
  const [phone, setPhone] = useState("")

  const value: DeliveryContextValue = {
    date,
    timeSlotId,
    phone,
    setDate,
    setTimeSlotId,
    setPhone,
  }

  return <DeliveryContext.Provider value={value}>{children}</DeliveryContext.Provider>
}

/** The shared delivery choices. Only works inside <DeliveryProvider> (the root layout). */
export function useDelivery() {
  const delivery = useContext(DeliveryContext)
  if (!delivery) throw new Error("useDelivery must be used inside <DeliveryProvider>")
  return delivery
}
