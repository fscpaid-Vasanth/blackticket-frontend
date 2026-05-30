"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useListingStore } from "../../lib/store/listingStore"
import { useAuthStore } from "../../lib/store/authStore"
import { formatPrice, formatDate } from "../../lib/utils"
import { 
  ArrowLeft, 
  PlusSquare, 
  MapPin, 
  Armchair, 
  Clock, 
  CheckCircle2, 
  Hourglass, 
  Ban, 
  Info,
  DollarSign
} from "lucide-react"

export default function MyListingsPage() {
  const { listings } = useListingStore()
  const { user } = useAuthStore()

  const [activeTab, setActiveTab] = useState<"active" | "pending" | "sold">("active")

  // Filter listings where current user is the seller
  const sellerListings = listings.filter((l) => l.sellerId === user?.id)

  const activeListings = sellerListings.filter((l) => l.status === "active")
  const pendingListings = sellerListings.filter((l) => l.status === "pending")
  const soldListings = sellerListings.filter((l) => l.status === "sold" || l.status === "rejected")

  const getFilteredListings = () => {
    if (activeTab === "pending") return pendingListings
    if (activeTab === "sold") return soldListings
    return activeListings
  }

  const currentListings = getFilteredListings()

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <span className="text-[10px] font-black uppercase text-primary tracking-wider">Seller Center</span>
          <h1 className="text-xl font-black uppercase tracking-tight text-foreground">My Ticket Listings</h1>
        </div>
        <Link 
          href="/sell" 
          className="flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase px-4 shadow-[0_0_15px_rgba(255,229,0,0.25)] transition-transform hover:scale-105 active:scale-95"
        >
          <PlusSquare className="h-4.5 w-4.5" />
          List New Ticket
        </Link>
      </div>

      {/* Tabs selectors */}
      <div className="flex gap-2 border-b border-border pb-px">
        {[
          { id: "active", label: `Active Resales (${activeListings.length})`, icon: CheckCircle2 },
          { id: "pending", label: `Pending Reviews (${pendingListings.length})`, icon: Hourglass },
          { id: "sold", label: `Past / Rejected (${soldListings.length})`, icon: DollarSign }
        ].map((tab) => {
          const Icon = tab.icon
          const isSelected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 py-2.5 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-all ${
                isSelected 
                  ? "border-primary text-primary" 
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Listings list layout */}
      {currentListings.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card/10 py-16 text-center">
          <Info className="mx-auto h-8 w-8 text-muted-foreground animate-pulse" />
          <h3 className="mt-4 text-sm font-extrabold text-foreground">No listings found</h3>
          <p className="mt-1 text-xs text-muted-foreground font-semibold">You don't have any tickets under this status.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentListings.map((listing) => {
            const isPending = listing.status === "pending"
            const isSold = listing.status === "sold"
            const isRejected = listing.status === "rejected"

            return (
              <div 
                key={listing.id} 
                className={`rounded-2xl border bg-card/25 p-4.5 space-y-4 shadow-sm relative ${
                  isRejected ? "border-accent/30" : "border-border"
                }`}
              >
                {/* Header status bar */}
                <div className="flex items-center justify-between border-b border-border pb-3.5">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black uppercase text-muted-foreground block">Resale ID</span>
                    <span className="text-[10px] font-black text-foreground">{listing.id}</span>
                  </div>
                  
                  {/* Status Indicator */}
                  <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                    isPending 
                      ? "bg-secondary text-foreground border-border/80" 
                      : isSold 
                      ? "bg-primary/10 border-primary/20 text-primary"
                      : isRejected
                      ? "bg-accent/15 border-accent/20 text-accent"
                      : "bg-primary/10 border-primary/20 text-primary"
                  }`}>
                    {listing.status === "active" ? "active resale" : listing.status}
                  </span>
                </div>

                {/* Movie specs */}
                <div className="flex gap-4">
                  <div className="h-16 w-12 rounded bg-secondary overflow-hidden border border-border shrink-0">
                    <img src={listing.moviePoster} alt={listing.movieName} className="h-full w-full object-cover" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-foreground leading-normal">{listing.movieName}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold flex items-center gap-0.5">
                      <MapPin className="h-3 w-3 text-primary" />
                      {listing.theatreName}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-foreground font-black">
                      <span>{listing.date}</span>
                      <span>•</span>
                      <span>{listing.showtime}</span>
                    </div>
                  </div>
                </div>

                {/* Seat list tags */}
                <div className="flex items-center gap-2 border-y border-border/40 py-2.5 text-xs text-muted-foreground">
                  <Armchair className="h-4 w-4 text-primary" />
                  <span className="font-bold mr-1">Seats:</span>
                  <div className="flex flex-wrap gap-1">
                    {listing.seats.map((seat) => (
                      <span key={seat} className="rounded bg-secondary py-0.5 px-1.5 text-[9px] font-black border border-border/60 text-foreground uppercase">
                        {seat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Price indicators */}
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="text-[9px] text-muted-foreground block uppercase font-black">Selling Price</span>
                    <span className="text-sm font-black text-foreground">{formatPrice(listing.sellingPrice)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-muted-foreground block uppercase font-black">Discount Rate</span>
                    <span className="text-xs font-black text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                      {listing.discountPercentage}% OFF
                    </span>
                  </div>
                </div>

                {/* Admin notes if rejected */}
                {isRejected && (
                  <div className="rounded-xl bg-accent/5 border border-accent/25 p-2.5 text-[9px] text-accent leading-normal">
                    ⚠️ Rejected by Admin: Barcode scan mismatches an existing listing records. Fraud alert logged.
                  </div>
                )}

              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
