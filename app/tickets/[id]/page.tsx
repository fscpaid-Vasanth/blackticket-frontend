"use client"

import React, { use, useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useListingStore } from "../../../lib/store/listingStore"
import { useAuthStore } from "../../../lib/store/authStore"
import { formatPrice, formatDate } from "../../../lib/utils"
import { 
  ShieldCheck, 
  MapPin, 
  Armchair, 
  Clock, 
  ArrowLeft, 
  Calendar, 
  Coins, 
  UserCheck, 
  HelpCircle,
  Lock,
  Sparkles,
  ChevronRight
} from "lucide-react"
import CountdownTimer from "../../../components/ui/CountdownTimer"

export default function TicketDetails({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const { listings } = useListingStore()
  const { user } = useAuthStore()

  const listing = listings.find((l) => l.id === id)

  if (!listing) {
    return (
      <div className="py-24 text-center space-y-4">
        <h2 className="text-lg font-black text-foreground">Ticket Resale Not Found</h2>
        <p className="text-xs text-muted-foreground">The ticket listing may have already been sold or rejected.</p>
        <Link href="/listings" className="inline-flex h-9 items-center justify-center gap-1 bg-primary text-primary-foreground font-black text-xs px-4 rounded-xl uppercase tracking-wider">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Listings
        </Link>
      </div>
    )
  }

  // Pre-calculate final price
  const serviceFee = Math.round(listing.sellingPrice * 0.05 + 10)
  const totalAmount = listing.sellingPrice + serviceFee

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link href="/listings" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Movie Banner & Ticket Mask Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Movie Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden aspect-video sm:aspect-[21/9] border border-border">
            <img 
              src={listing.moviePoster} 
              alt={listing.movieName} 
              className="h-full w-full object-cover" 
            />
            {/* Gradient Mask */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
            
            {/* Urgent timer overlay */}
            <div className="absolute top-4 left-4">
              <span className="text-[10px] font-black uppercase bg-primary text-primary-foreground py-1 px-2.5 rounded-lg shadow-lg">
                {listing.discountPercentage}% DISCOUNT
              </span>
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-3xl font-black uppercase text-foreground tracking-tight">
                  {listing.movieName}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs font-bold text-muted-foreground">
                  <span className="text-foreground">Language: {listing.city === "Chennai" ? "Tamil" : "Kannada"}</span>
                  <span>•</span>
                  <span>Duration: 2h 45m</span>
                  <span>•</span>
                  <span className="bg-secondary px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase">UA 16+</span>
                </div>
              </div>

              <CountdownTimer showtime={listing.showtime} date={listing.date} className="shadow-lg" />
            </div>
          </div>

          {/* Ticket Security Display (Masked QR) */}
          <div className="rounded-2xl border border-dashed border-border/80 bg-card/10 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-primary" />
                  Secure Ticket Preview
                </h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">Masked to prevent duplicate saving before sale</p>
              </div>
              <span className="text-[9px] font-black uppercase bg-accent/15 text-accent border border-accent/20 px-2 py-0.5 rounded">
                Masked State
              </span>
            </div>

            {/* Blurred Mockup Ticket */}
            <div className="relative rounded-xl overflow-hidden border border-border bg-card p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
              
              {/* Left Side: Mock Seat Details */}
              <div className="space-y-3 w-full sm:w-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">Show date</span>
                    <span className="text-xs font-black text-foreground">{formatDate(listing.date)}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">Showtime</span>
                    <span className="text-xs font-black text-foreground">{listing.showtime}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">Seats Row</span>
                    <span className="text-xs font-black text-foreground">{listing.seats.join(", ")}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">Quantity</span>
                    <span className="text-xs font-black text-foreground">{listing.seats.length} Tickets</span>
                  </div>
                </div>
                <div className="pt-2">
                  <span className="text-[9px] font-black uppercase text-muted-foreground block tracking-wider">Theatre hall</span>
                  <span className="text-xs font-extrabold text-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-primary" />
                    {listing.theatreName}
                  </span>
                </div>
              </div>

              {/* Right Side: Masked QR code */}
              <div className="relative h-32 w-32 shrink-0 rounded-lg overflow-hidden border border-border bg-secondary/30 flex items-center justify-center">
                
                {/* Visual blur overlay */}
                <div className="absolute inset-0 bg-cover bg-center filter blur-md opacity-25" style={{ backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg')` }} />
                
                {/* Pixelated blocking blocks to simulate barcode */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center bg-black/60 backdrop-blur-[6px]">
                  <Lock className="h-6 w-6 text-primary animate-bounce mb-1" />
                  <span className="text-[9px] font-extrabold text-foreground leading-normal uppercase">
                    QR Locked
                  </span>
                  <span className="text-[8px] text-muted-foreground mt-0.5">
                    Unlock on payment
                  </span>
                </div>
              </div>
            </div>

            {/* Note text if any */}
            {listing.notes && (
              <div className="rounded-xl bg-secondary/30 p-3.5 border border-border text-[11px] text-muted-foreground leading-relaxed">
                <span className="font-extrabold text-foreground block mb-0.5">Seller's Note:</span>
                "{listing.notes}"
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Checkout Card, Escrow Notice & Trust Scores */}
        <div className="space-y-6">
          
          {/* Order Summary & Purchase Box */}
          <div className="rounded-2xl border border-primary/20 bg-card p-5 space-y-4 shadow-[0_0_25px_rgba(255,229,0,0.02)]">
            <h3 className="text-xs font-black uppercase tracking-wider text-foreground">
              Resale Transaction Summary
            </h3>

            {/* Price list breakdown */}
            <div className="space-y-2 text-xs border-b border-border pb-3.5">
              <div className="flex justify-between text-muted-foreground">
                <span>Original Price</span>
                <span className="line-through">{formatPrice(listing.originalPrice)}</span>
              </div>
              <div className="flex justify-between font-bold text-foreground">
                <span>Resell Price</span>
                <span className="text-primary">{formatPrice(listing.sellingPrice)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-[10px]">
                <span className="flex items-center gap-1">
                  Secure Escrow Fee
                  <span title="Marketplace operating and verification fee">
                    <HelpCircle className="h-3 w-3 cursor-pointer" />
                  </span>
                </span>
                <span>{formatPrice(serviceFee)}</span>
              </div>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] font-black uppercase text-muted-foreground block tracking-wider">Total Payable</span>
                <span className="text-xl font-black text-foreground tracking-tight">
                  {formatPrice(totalAmount)}
                </span>
              </div>
              <div className="rounded bg-primary/10 border border-primary/20 text-[9px] font-extrabold text-primary py-0.5 px-2">
                ₹{listing.originalPrice - listing.sellingPrice} SAVED
              </div>
            </div>

            {/* Buy CTA */}
            <Link
              href={`/checkout/${listing.id}`}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/20 hover:scale-[1.01] transition-transform active:scale-95"
            >
              Secure Checkout
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Escrow Mandate Info */}
          <div className="rounded-2xl border border-border bg-card/25 p-4.5 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary text-glow" />
              100% Escrow Protection
            </h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              We hold the seller's payment in a secure escrow vault. Payout is released automatically <strong>30 minutes after the show starts</strong> unless you raise a dispute.
            </p>
            <div className="rounded-lg bg-secondary/50 p-2.5 border border-border/80 text-[10px] font-bold text-foreground">
              ⚠️ Gate Entry Guarantee: Full Refund if QR scan fails.
            </div>
          </div>

          {/* Seller Reputation Metrics */}
          <div className="rounded-2xl border border-border bg-card/25 p-4.5 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Seller Reputation
            </h4>
            
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 overflow-hidden rounded-xl bg-secondary border border-border">
                <img 
                  src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=150" 
                  alt={listing.sellerName} 
                  className="h-full w-full object-cover" 
                />
              </div>
              <div>
                <span className="text-xs font-extrabold text-foreground block">{listing.sellerName}</span>
                <span className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                  <UserCheck className="h-3.5 w-3.5 text-primary" />
                  Verified Ticket Reseller
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-center">
              <div className="rounded-xl bg-secondary/30 p-2 border border-border/40">
                <span className="text-[9px] font-black uppercase text-muted-foreground block">Trust Score</span>
                <span className="text-xs font-black text-primary">{listing.sellerTrustScore}% Score</span>
              </div>
              <div className="rounded-xl bg-secondary/30 p-2 border border-border/40">
                <span className="text-[9px] font-black uppercase text-muted-foreground block">Past Sales</span>
                <span className="text-xs font-black text-foreground">38 Tickets</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
