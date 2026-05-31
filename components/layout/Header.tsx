"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuthStore } from "../../lib/store/authStore"
import { useListingStore } from "../../lib/store/listingStore"
import { cn } from "../../lib/utils"
import AuthModals from "../auth/AuthModals"
import { 
  Ticket, 
  MapPin, 
  Bell, 
  User as UserIcon, 
  LogOut, 
  ShieldAlert, 
  Coins, 
  Compass, 
  PlusSquare, 
  Menu, 
  X,
  Sparkles
} from "lucide-react"

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, authLoading, notifications, switchRole, logout, markNotificationsAsRead } = useAuthStore()
  const { city, setCity } = useListingStore()
  
  const [showRoleMenu, setShowRoleMenu] = useState(false)
  const [showNotifMenu, setShowNotifMenu] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  // Auth Modals State
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin")

  const unreadNotifs = notifications.filter(n => !n.read)

  const handleRoleChange = (role: "buyer" | "seller" | "admin") => {
    switchRole(role)
    setShowRoleMenu(false)
    
    // Redirect to correct dashboard based on role for seamless demo
    if (role === "admin") {
      router.push("/admin/dashboard")
    } else if (role === "seller") {
      router.push("/dashboard")
    } else {
      router.push("/")
    }
  }

  const openAuth = (tab: "signin" | "signup") => {
    setAuthTab(tab)
    setIsAuthOpen(true)
    setShowMobileMenu(false)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left Side: Brand and City Selector */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-glow group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_0_15px_rgba(255,229,0,0.4)] transition-transform group-hover:scale-105">
              <Ticket className="h-5 w-5 rotate-[-15deg]" />
            </div>
            <span className="text-xl font-black tracking-tighter text-foreground sm:block">
              BLACK<span className="text-primary">TICKET</span>
            </span>
          </Link>

          {/* City Selector */}
          <div className="relative hidden md:block">
            <div className="flex items-center gap-1 rounded-full border border-border bg-secondary/50 py-1.5 px-3.5 text-xs font-semibold text-foreground transition-all hover:border-primary/50">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              <select 
                value={city} 
                onChange={(e) => setCity(e.target.value as "Bengaluru" | "Chennai")}
                className="bg-transparent font-sans text-xs font-bold text-foreground outline-none cursor-pointer pr-1"
              >
                <option value="Bengaluru" className="bg-card text-foreground">Bengaluru</option>
                <option value="Chennai" className="bg-card text-foreground">Chennai</option>
              </select>
            </div>
          </div>
        </div>

        {/* Center: Navigation Links for Desktop */}
        <nav className="hidden lg:flex items-center gap-6">
          <Link 
            href="/listings" 
            className={cn(
              "text-[15.4px] font-bold tracking-wide transition-colors hover:text-primary",
              pathname === "/listings" ? "text-primary text-glow" : "text-muted-foreground"
            )}
          >
            Browse Resales
          </Link>
          <Link 
            href="/sell" 
            className={cn(
              "text-[15.4px] font-bold tracking-wide transition-colors hover:text-primary",
              pathname === "/sell" ? "text-primary text-glow" : "text-muted-foreground"
            )}
          >
            Resell Ticket
          </Link>
          <Link 
            href="/listings" 
            className={cn(
              "text-[15.4px] font-bold tracking-wide transition-colors hover:text-primary",
              pathname === "/listings" ? "text-primary text-glow" : "text-muted-foreground"
            )}
          >
            Buy Ticket
          </Link>
          {user?.role === "admin" && (
            <Link 
              href="/admin/dashboard" 
              className={cn(
                "flex items-center gap-1 text-[15.4px] font-bold text-accent text-glow-red transition-colors hover:text-accent/80",
                pathname.startsWith("/admin") ? "text-accent" : ""
              )}
            >
              <ShieldAlert className="h-4 w-4" />
              Admin Portal
            </Link>
          )}
        </nav>

        {/* Right Side: Search, Notifications, Avatar */}
        <div className="flex items-center gap-4">
          
          {/* Demo Role Switcher Badge - Removed from navbar and placed in bottom-left float */}

          {/* Notifications Bell */}
          {user && (
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifMenu(!showNotifMenu)
                  if (!showNotifMenu) markNotificationsAsRead()
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/50 border border-border text-foreground transition-all hover:bg-secondary"
              >
                <Bell className="h-5 w-5" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[9px] font-black text-white shadow-lg animate-bounce">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2.5 w-80 rounded-xl border border-border bg-card p-1 shadow-2xl max-h-[400px] overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-border">
                    <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">Notifications</span>
                    <span className="text-[10px] font-bold text-primary">Mock Live</span>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-muted-foreground">
                      No notifications yet
                    </div>
                  ) : (
                    <div className="p-1 space-y-1">
                      {notifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          className={cn(
                            "rounded-lg p-2.5 text-left transition-colors",
                            notif.read ? "bg-transparent" : "bg-primary/5 hover:bg-primary/10 border-l-2 border-primary"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-foreground">{notif.title}</span>
                            <span className="text-[9px] text-muted-foreground">Just now</span>
                          </div>
                          <p className="mt-1 text-[11px] leading-4 text-muted-foreground">{notif.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Profile / Login Sign In Buttons */}
          {authLoading ? (
            /* Firebase resolving session — show skeleton to avoid flicker */
            <div className="flex items-center gap-2">
              <div className="h-9 w-24 animate-pulse rounded-xl bg-secondary/50 border border-border" />
              <div className="h-9 w-9 animate-pulse rounded-full bg-secondary/50 border border-border" />
            </div>
          ) : user ? (
            <div className="flex items-center gap-3">
              <Link 
                href="/dashboard"
                className="flex items-center gap-2.5 group"
              >
                {/* Trust Score next to profile picture on desktop */}
                <div className="hidden sm:flex flex-col items-end justify-center">
                  <span className="text-[10px] font-black text-foreground group-hover:text-primary transition-colors">{user.name}</span>
                  <span className="text-[9px] font-black text-primary flex items-center gap-0.5">
                    🛡️ {user.trustScore}% Score
                  </span>
                </div>
                
                {/* Profile Avatar Container with mini Trust badge overlay */}
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/50 transition-transform group-hover:scale-105">
                  <img 
                    src={user.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150"} 
                    alt={user.name} 
                    className="h-full w-full object-cover" 
                  />
                  <span className="absolute -bottom-1 -right-1 flex h-4 w-7 items-center justify-center rounded bg-primary text-[8px] font-black text-primary-foreground border border-black shadow">
                    {user.trustScore}%
                  </span>
                </div>
              </Link>
              <button 
                onClick={logout}
                className="hidden md:flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/35 border border-border text-muted-foreground hover:text-accent hover:border-accent/40 transition-colors"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => openAuth("signin")}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-secondary border border-border text-foreground hover:bg-secondary/80 font-extrabold text-xs px-3 sm:px-4 tracking-wider uppercase transition-all"
              >
                Sign In
              </button>
              <button 
                onClick={() => openAuth("signup")}
                className="hidden md:flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs px-4 tracking-wider uppercase shadow-[0_0_15px_rgba(255,229,0,0.25)] hover:shadow-[0_0_20px_rgba(255,229,0,0.4)] transition-all"
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Hamburger Menu on Mobile */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/50 border border-border lg:hidden text-foreground"
          >
            {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {showMobileMenu && (
        <div className="border-t border-border bg-card/95 py-4 px-6 lg:hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-4">
            <Link 
              href="/listings" 
              onClick={() => setShowMobileMenu(false)}
              className="text-[15.4px] font-bold text-foreground py-1"
            >
              Browse Resales
            </Link>
            <Link 
              href="/sell" 
              onClick={() => setShowMobileMenu(false)}
              className="text-[15.4px] font-bold text-foreground py-1"
            >
              Resell Ticket
            </Link>
            <Link 
              href="/listings" 
              onClick={() => setShowMobileMenu(false)}
              className="text-[15.4px] font-bold text-foreground py-1"
            >
              Buy Ticket
            </Link>
            {!user && (
              <button 
                onClick={() => openAuth("signup")}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs tracking-wider uppercase"
              >
                Sign Up Now
              </button>
            )}
            {user && (
              <>
                <Link 
                  href="/dashboard" 
                  onClick={() => setShowMobileMenu(false)}
                  className="text-sm font-semibold text-foreground py-1 border-t border-border/50 pt-3"
                >
                  User Dashboard
                </Link>
                {user.role === "admin" && (
                  <Link 
                    href="/admin/dashboard" 
                    onClick={() => setShowMobileMenu(false)}
                    className="text-sm font-bold text-accent py-1"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => { logout(); setShowMobileMenu(false); }}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-secondary border border-border text-accent font-extrabold text-xs uppercase"
                >
                  Logout
                </button>
              </>
            )}
            
            {/* Mobile City Selector */}
            <div className="flex items-center gap-2 border-t border-border/50 pt-4 mt-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="text-xs font-bold text-muted-foreground mr-2">City:</span>
              <button 
                onClick={() => { setCity("Bengaluru"); setShowMobileMenu(false); }}
                className={cn("text-xs font-bold rounded-lg px-3 py-1", city === "Bengaluru" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}
              >
                Bengaluru
              </button>
              <button 
                onClick={() => { setCity("Chennai"); setShowMobileMenu(false); }}
                className={cn("text-xs font-bold rounded-lg px-3 py-1", city === "Chennai" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}
              >
                Chennai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Auth Modals */}
      <AuthModals 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        initialTab={authTab}
      />

      {/* Floating Demo Role Switcher in bottom-left corner of viewport */}
      {user && (
        <div className="fixed bottom-20 lg:bottom-6 left-4 z-40">
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex h-9 items-center gap-1.5 rounded-full bg-card/90 border border-border/80 hover:border-primary/50 px-3 text-[10px] font-black uppercase text-muted-foreground hover:text-primary tracking-wider shadow-xl backdrop-blur-md transition-all active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary animate-pulse" />
              Demo: {user.role}
            </button>
            
            {showRoleMenu && (
              <div className="absolute bottom-11 left-0 w-44 rounded-xl border border-border bg-card p-1 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-150">
                <div className="px-2.5 py-1.5 text-[9px] font-black tracking-wider text-muted-foreground uppercase">
                  Quick Role Switcher
                </div>
                <button
                  onClick={() => handleRoleChange("buyer")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold hover:bg-secondary text-left",
                    user.role === "buyer" ? "text-primary bg-secondary/30" : "text-foreground"
                  )}
                >
                  Buyer (Ramesh)
                </button>
                <button
                  onClick={() => handleRoleChange("seller")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold hover:bg-secondary text-left",
                    user.role === "seller" ? "text-primary bg-secondary/30" : "text-foreground"
                  )}
                >
                  Seller (Suresh)
                </button>
                <button
                  onClick={() => handleRoleChange("admin")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold hover:bg-secondary text-left",
                    user.role === "admin" ? "text-primary bg-secondary/30" : "text-foreground"
                  )}
                >
                  Admin (Vikram)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
