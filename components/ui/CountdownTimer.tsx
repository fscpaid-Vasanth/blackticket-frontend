"use client"

import React, { useState, useEffect } from "react"
import { Clock } from "lucide-react"
import { getCountdownTime } from "../../lib/utils"

interface CountdownTimerProps {
  showtime: string;
  date: string;
  className?: string;
}

export default function CountdownTimer({ showtime, date, className }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; isPast: boolean } | null>(null)

  useEffect(() => {
    // Calculate once on mount
    setTimeLeft(getCountdownTime(showtime, date))

    // Set up tick interval
    const interval = setInterval(() => {
      setTimeLeft(getCountdownTime(showtime, date))
    }, 60000) // update every minute

    return () => clearInterval(interval)
  }, [showtime, date])

  if (!timeLeft) {
    return (
      <div className={`flex items-center gap-1 text-[11px] font-bold text-muted-foreground animate-pulse ${className}`}>
        <Clock className="h-3 w-3" />
        Calculating...
      </div>
    )
  }

  if (timeLeft.isPast) {
    return (
      <div className={`flex items-center gap-1 text-[11px] font-extrabold text-accent uppercase ${className}`}>
        <Clock className="h-3 w-3" />
        Show Started
      </div>
    )
  }

  const isUrgent = timeLeft.hours < 2

  return (
    <div 
      className={`flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
        isUrgent 
          ? "bg-accent/15 border border-accent/30 text-accent text-glow-red animate-pulse" 
          : "bg-primary/10 border border-primary/20 text-primary"
      } ${className}`}
    >
      <Clock className={`h-3 w-3 ${isUrgent ? "animate-spin duration-[3000ms]" : ""}`} />
      <span>
        {timeLeft.hours > 0 ? `${timeLeft.hours}h ` : ""}{timeLeft.minutes}m left
      </span>
    </div>
  )
}
