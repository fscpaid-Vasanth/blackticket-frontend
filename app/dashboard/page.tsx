"use client"

import React from "react"
import Link from "next/link"
import { useAuthStore } from "../../lib/store/authStore"
import { useListingStore } from "../../lib/store/listingStore"
import { formatPrice, formatDate } from "../../lib/utils"
import { 
  Coins, 
  Lock, 
  Ticket, 
  ShieldCheck, 
  TrendingUp, 
  Wallet, 
  MapPin, 
  Clock, 
  HelpCircle,
  ExternalLink,
  MessageSquareWarning,
  ListOrdered
} from "lucide-react"

export default function UserDashboard() {
  const { user, notifications } = useAuthStore()
  const { listings, orders } = useListingStore()

  // Guard: if guest, prompt login
  if (!user) {
    return (
      <div className="py-24 text-center space-y-4">
        <h2 className="text-lg font-black text-foreground">Authentication Required</h2>
        <p className="text-xs text-muted-foreground">Please log in to access your reseller dashboard.</p>
        <Link href="/login" className="inline-flex h-9 bg-primary text-primary-foreground font-black text-xs px-4 rounded-xl uppercase tracking-wider items-center justify-center">
          Login Now
        </Link>
      </div>
    )
  }

  // Calculate metrics based on role
  const isSeller = user.role === "seller"
  
  // Filter user listings & orders
  const myListings = listings.filter((l) => l.sellerId === user.id)
  const activeCount = myListings.filter((l) => l.status === "active").length
  const soldCount = myListings.filter((l) => l.status === "sold").length

  const myPurchases = orders.filter((o) => o.buyerId === user.id)

  return (
    <div className="space-y-6">
      
      <div className="rounded-3xl border border-border/80 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-card to-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-md">
        <div className="flex items-center gap-4">
          {/* Dashboard Avatar with micro Trust score overlay badge */}
          <div className="relative">
            <div className="h-14 w-14 overflow-hidden rounded-2xl border border-primary/20 bg-secondary shadow-lg">
              <img src={user.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150"} alt={user.name} className="h-full w-full object-cover" />
            </div>
            <span className="absolute -bottom-1 -right-1.5 flex h-4 items-center justify-center rounded-lg bg-primary text-[8.5px] font-black text-primary-foreground border border-black shadow px-1.5 py-0.5">
              🛡️ {user.trustScore}%
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black uppercase text-foreground">{user.name}</h2>
              <span className="text-[9px] font-black uppercase bg-primary/10 border border-primary/20 text-primary py-0.5 px-2 rounded-full">
                {user.role}
              </span>
              {/* Pill badge displaying trust score near name/role */}
              <span className="text-[9px] font-black uppercase bg-secondary border border-border/80 text-foreground py-0.5 px-2 rounded-full flex items-center gap-0.5 shadow-sm">
                🛡️ {user.trustScore}% Trust
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground font-bold">Member since {formatDate(user.joinedDate)}</p>
          </div>
        </div>

        {/* Detailed Seller Trust Score Side Card */}
        {isSeller && (
          <div className="rounded-2xl bg-secondary/50 border border-border p-3 flex items-center gap-3">
            <div className="text-right">
              <span className="text-[9px] font-black uppercase text-muted-foreground block">Reseller Rating</span>
              <span className="text-sm font-black text-primary">{user.trustScore}% Trust Score</span>
            </div>
            <div className="h-9 w-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-primary text-glow animate-pulse" />
            </div>
          </div>
        )}
      </div>

      {/* QUICK STATS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Wallet balance */}
        <div className="rounded-2xl border border-border bg-card/20 p-4 space-y-2">
          <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">Withdrawable Funds</span>
          <span className="text-xl font-black text-foreground block">{formatPrice(user.walletBalance)}</span>
          <Link href="/wallet" className="text-[9px] font-black text-primary hover:underline uppercase flex items-center gap-1">
            <Wallet className="h-3 w-3" />
            Wallet Hub
          </Link>
        </div>

        {/* Escrow balance */}
        <div className="rounded-2xl border border-border bg-card/20 p-4 space-y-2">
          <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">Escrow Holds</span>
          <span className="text-xl font-black text-foreground block">{formatPrice(user.escrowBalance)}</span>
          <span className="text-[9px] font-bold text-muted-foreground flex items-center gap-0.5">
            <Lock className="h-3 w-3 text-primary" />
            Protected
          </span>
        </div>

        {/* Listings Stats */}
        <div className="rounded-2xl border border-border bg-card/20 p-4 space-y-2">
          <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">Active Listings</span>
          <span className="text-xl font-black text-foreground block">{activeCount} Resales</span>
          <Link href="/my-listings" className="text-[9px] font-black text-primary hover:underline uppercase flex items-center gap-1">
            <Ticket className="h-3 w-3" />
            My Listings
          </Link>
        </div>

        {/* Orders/Purchases */}
        <div className="rounded-2xl border border-border bg-card/20 p-4 space-y-2">
          <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">My Purchases</span>
          <span className="text-xl font-black text-foreground block">{myPurchases.length} Tickets</span>
          <Link href="/purchases" className="text-[9px] font-black text-primary hover:underline uppercase flex items-center gap-1">
            <ListOrdered className="h-3 w-3" />
            My Purchases
          </Link>
        </div>

      </div>

      {/* DETAILED CONTENT HUB */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Recent Activity (Orders / Sales) */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Recent Resale Performance</h3>

          {/* Activity list */}
          <div className="rounded-2xl border border-border bg-card/15 p-4 space-y-4">
            
            {/* Visual HTML charts representing performance */}
            <div className="space-y-3">
              <span className="text-[10px] font-black uppercase text-muted-foreground tracking-wider block">Weekly Resale volume</span>
              <div className="h-28 flex items-end gap-3.5 pt-4 pb-2 border-b border-border/60">
                {[40, 60, 50, 75, 95, 80, 98].map((pct, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <div 
                      className="w-full rounded-t-md bg-primary shadow-[0_0_8px_#ffe500]" 
                      style={{ height: `${pct}%` }} 
                    />
                    <span className="text-[9px] font-bold text-muted-foreground">M{idx+19}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center text-[10px] font-bold text-muted-foreground pt-1">
                <span>Processed Escrows</span>
                <span className="text-primary font-black">+₹24,500 processed</span>
              </div>
            </div>

            {/* Quick disputes notifier */}
            <div className="rounded-xl border border-border/80 bg-secondary/30 p-3 flex items-start gap-3">
              <MessageSquareWarning className="h-5 w-5 text-accent mt-0.5 shrink-0" />
              <div className="space-y-1">
                <span className="text-xs font-extrabold text-foreground block">Dispute Resolution Desk</span>
                <p className="text-[10px] text-muted-foreground leading-normal">Have entry issues? Monitor open tickets disputes or resolve questions with buyers/admins.</p>
                <Link href="/disputes" className="inline-flex items-center gap-0.5 text-[10px] font-black text-primary uppercase mt-1">
                  View dispute logs
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>

          </div>
        </div>

        {/* Right Column: Active alerts & notifications */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-foreground font-sans">System Alerts & Notifications</h3>

          <div className="rounded-2xl border border-border bg-card/15 p-4 space-y-3">
            {notifications.slice(0, 3).map((notif) => (
              <div key={notif.id} className="rounded-xl bg-secondary/40 border border-border p-3 text-left space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-foreground block">{notif.title}</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${notif.read ? "bg-transparent" : "bg-primary animate-ping"}`} />
                </div>
                <p className="text-[10px] leading-relaxed text-muted-foreground">{notif.message}</p>
              </div>
            ))}
            
            <div className="text-center pt-2">
              <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider block">
                🔴 Automatic Payout Release Safeguards Active
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}
