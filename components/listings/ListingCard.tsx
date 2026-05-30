"use client"

import React from "react"
import Link from "next/link"
import { Listing } from "../../types"
import { formatPrice } from "../../lib/utils"
import { ShieldCheck, MapPin, Armchair, ArrowUpRight } from "lucide-react"
import CountdownTimer from "../ui/CountdownTimer"

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const isUrgent = () => {
    // Show urgent styling if ticket showtime is today
    const today = new Date().toISOString().split("T")[0]
    return listing.date === today
  }

  return (
    <div className={`group relative rounded-2xl border ${
      isUrgent() 
        ? "border-primary/20 bg-card/60 shadow-[0_0_20px_rgba(255,229,0,0.03)]" 
        : "border-border bg-card/30"
    } p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-card/75 hover:shadow-[0_12px_24px_rgba(0,0,0,0.4)]`}>
      
      {/* Discount Badge */}
      <div className="absolute top-5 left-5 z-10 flex h-7 items-center justify-center rounded-lg bg-primary text-primary-foreground font-black text-xs px-2.5 shadow-lg shadow-black/50">
        {listing.discountPercentage}% OFF
      </div>

      {/* Trust Badge */}
      <div className="absolute top-5 right-5 z-10 flex items-center gap-1 rounded-lg bg-background/80 backdrop-blur-md border border-border py-1 px-2 text-[10px] font-extrabold text-foreground">
        <ShieldCheck className="h-3 w-3 text-primary text-glow" />
        <span>{listing.sellerTrustScore}% Trust</span>
      </div>

      {/* Main Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-secondary">
        <img 
          src={listing.moviePoster} 
          alt={listing.movieName} 
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" 
        />
        {/* Dark overlay with countdown */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
        
        {/* Countdown Badge overlayed bottom-right */}
        <div className="absolute bottom-2.5 right-2.5">
          <CountdownTimer showtime={listing.showtime} date={listing.date} />
        </div>
      </div>

      {/* Movie Details */}
      <div className="mt-3.5 space-y-2.5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-foreground tracking-wide line-clamp-1 group-hover:text-primary transition-colors">
              {listing.movieName}
            </h3>
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground font-bold mt-0.5">
              <MapPin className="h-3 w-3 text-primary" />
              <span className="line-clamp-1">{listing.theatreName} ({listing.city})</span>
            </p>
          </div>
        </div>

        {/* Seat tags and Seat indicator */}
        <div className="flex items-center justify-between border-y border-border/50 py-2 text-xs">
          <div className="flex items-center gap-1 font-bold text-muted-foreground">
            <Armchair className="h-3.5 w-3.5 text-primary/70" />
            <span>Seats</span>
          </div>
          <div className="flex items-center gap-1 font-black text-foreground">
            {listing.seats.map((seat) => (
              <span key={seat} className="rounded bg-secondary py-0.5 px-1.5 text-[10px] tracking-wider border border-border/40">
                {seat}
              </span>
            ))}
          </div>
        </div>

        {/* Pricing & Buy CTA */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-[10px] font-black uppercase text-muted-foreground block tracking-wider">Selling Price</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-black text-foreground tracking-tight">
                {formatPrice(listing.sellingPrice)}
              </span>
              <span className="text-xs font-bold text-muted-foreground line-through">
                {formatPrice(listing.originalPrice)}
              </span>
            </div>
          </div>

          <Link
            href={`/tickets/${listing.id}`}
            className="flex h-9 items-center justify-center gap-1 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs px-3 shadow-[0_0_10px_rgba(255,229,0,0.15)] hover:shadow-[0_0_15px_rgba(255,229,0,0.3)] transition-all hover:scale-105 active:scale-95"
          >
            Buy
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
