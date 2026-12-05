/* Figma "Choose Delivery Date" slots; the API has no slot list (`deliveryTime` is free text). */
import type { DeliveryTimeSlot } from "@/lib/delivery/delivery.types"

export const DELIVERY_TIME_SLOTS: DeliveryTimeSlot[] = [
  { id: "11-14", label: "11AM - 2PM" },
  { id: "15-17", label: "3PM - 5PM" },
  { id: "18-20", label: "6PM - 8PM" },
]
