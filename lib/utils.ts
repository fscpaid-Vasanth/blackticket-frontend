import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function getCountdownTime(showtimeStr: string, dateStr: string): { hours: number; minutes: number; isPast: boolean } {
  const showtimeDate = new Date(`${dateStr}T${showtimeStr}:00`)
  const now = new Date()
  
  const diffMs = showtimeDate.getTime() - now.getTime()
  if (diffMs <= 0) {
    return { hours: 0, minutes: 0, isPast: true }
  }
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60))
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
  
  return { hours, minutes, isPast: false }
}
