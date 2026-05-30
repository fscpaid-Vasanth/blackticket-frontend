"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuthStore } from "../../lib/store/authStore"
import { cn } from "../../lib/utils"
import { 
  Home, 
  Search, 
  PlusCircle, 
  User, 
  ShieldAlert
} from "lucide-react"

export default function MobileNav() {
  const pathname = usePathname()
  const { user } = useAuthStore()

  // Don't show bottom nav on admin routes
  if (pathname.startsWith("/admin")) {
    return null
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 h-16 border-t border-border bg-card/80 backdrop-blur-xl lg:hidden flex items-center justify-around px-4 pb-safe">
      <Link 
        href="/" 
        className={cn(
          "flex flex-col items-center justify-center flex-1 py-1 transition-colors",
          pathname === "/" ? "text-primary" : "text-muted-foreground"
        )}
      >
        <Home className="h-5 w-5" />
        <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Home</span>
      </Link>

      <Link 
        href="/listings" 
        className={cn(
          "flex flex-col items-center justify-center flex-1 py-1 transition-colors",
          pathname === "/listings" ? "text-primary" : "text-muted-foreground"
        )}
      >
        <Search className="h-5 w-5" />
        <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Browse</span>
      </Link>

      <Link 
        href="/sell" 
        className="flex flex-col items-center justify-center flex-1 py-1 relative -top-3"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_15px_rgba(255,229,0,0.5)] border-4 border-background transition-transform active:scale-95">
          <PlusCircle className="h-6 w-6" />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground -mt-1.5">Resell</span>
      </Link>

      <Link 
        href={user ? "/dashboard" : "/login"} 
        className={cn(
          "flex flex-col items-center justify-center flex-1 py-1 transition-colors",
          pathname.startsWith("/dashboard") || pathname === "/login" ? "text-primary" : "text-muted-foreground"
        )}
      >
        <User className="h-5 w-5" />
        <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Profile</span>
      </Link>

      {user?.role === "admin" && (
        <Link 
          href="/admin/dashboard" 
          className={cn(
            "flex flex-col items-center justify-center flex-1 py-1 transition-colors",
            pathname.startsWith("/admin") ? "text-accent" : "text-accent/60"
          )}
        >
          <ShieldAlert className="h-5 w-5" />
          <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Admin</span>
        </Link>
      )}
    </div>
  )
}
