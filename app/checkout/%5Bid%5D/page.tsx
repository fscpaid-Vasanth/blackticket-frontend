"use client"

import React, { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useListingStore } from "../../../lib/store/listingStore"
import { useAuthStore } from "../../../lib/store/authStore"
import { formatPrice, formatDate } from "../../../lib/utils"
import { 
  ArrowLeft, 
  ShieldCheck, 
  CreditCard, 
  Lock, 
  Coins, 
  HelpCircle,
  CircleAlert,
  Loader2
} from "lucide-react"

export default function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const { listings, purchaseListing } = useListingStore()
  const { user, addNotification, deductWalletBalance } = useAuthStore()

  const [paying, setPaying] = useState(false)
  const [payMethod, setPayMethod] = useState<"wallet" | "gateway">("gateway")

  const listing = listings.find((l) => l.id === id)

  if (!listing) {
    return (
      <div className="py-24 text-center space-y-4">
        <h2 className="text-lg font-black text-foreground">Listing Not Found</h2>
        <p className="text-xs text-muted-foreground">The ticket may have already been sold.</p>
        <Link href="/" className="inline-flex h-9 items-center justify-center gap-1 bg-primary text-primary-foreground font-black text-xs px-4 rounded-xl uppercase tracking-wider">
          Back Home
        </Link>
      </div>
    )
  }

  const serviceFee = Math.round(listing.sellingPrice * 0.05 + 10)
  const totalAmount = listing.sellingPrice + serviceFee

  const handlePayment = async () => {
    if (!user) {
      router.push("/login")
      return
    }

    setPaying(true)

    try {
      // 1. If paying with wallet, deduct balance, otherwise standard mock gateway
      if (payMethod === "wallet") {
        if (user.walletBalance < totalAmount) {
          alert("Insufficient wallet balance. Please choose standard payment gateway.")
          setPaying(false)
          return
        }
        deductWalletBalance(totalAmount)
      }

      // 2. Perform the purchase in our store
      const order = await purchaseListing(
        listing.id,
        user.id,
        user.name,
        user.phone
      )

      // 3. Send success notification
      addNotification(
        "Escrow Order Secured",
        `Payment of ${formatPrice(totalAmount)} for '${listing.movieName}' is held in escrow. Access ticket now.`,
        "success"
      )

      // 4. Redirect to purchases
      router.push("/purchases")
    } catch (err) {
      console.error(err)
      alert("Checkout failed. Please try again.")
      setPaying(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border/60 pb-4">
        <Link href={`/tickets/${listing.id}`} className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/50 border border-border text-foreground hover:bg-secondary">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <span className="text-[10px] font-black uppercase text-primary tracking-wider">Checkout</span>
          <h1 className="text-lg sm:text-xl font-black uppercase tracking-tight text-foreground">Secure Payment Gateway</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Left column: payment details */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Order Brief */}
          <div className="rounded-2xl border border-border bg-card/20 p-5 space-y-3.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground">Order Summary</h3>
            <div className="flex gap-4">
              <div className="h-16 w-12 rounded bg-secondary overflow-hidden border border-border shrink-0">
                <img src={listing.moviePoster} alt={listing.movieName} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-foreground leading-normal">{listing.movieName}</h4>
                <p className="text-[10px] text-muted-foreground font-bold">{listing.theatreName}</p>
                <div className="flex items-center gap-2 text-[10px] text-foreground font-black">
                  <span>{formatDate(listing.date)}</span>
                  <span>•</span>
                  <span>{listing.showtime}</span>
                  <span>•</span>
                  <span className="text-primary">{listing.seats.length} Seats ({listing.seats.join(", ")})</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="rounded-2xl border border-border bg-card/20 p-5 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground">Choose Payment Method</h3>
            
            <div className="space-y-3">
              {/* Wallet Option */}
              {user && (
                <button
                  type="button"
                  onClick={() => setPayMethod("wallet")}
                  className={`flex w-full items-center justify-between p-4 rounded-xl border text-left transition-all ${
                    payMethod === "wallet" 
                      ? "border-primary bg-primary/5 text-primary shadow-[0_0_12px_rgba(255,229,0,0.04)]" 
                      : "border-border bg-card/30 text-foreground hover:border-primary/20"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Coins className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <span className="text-xs font-extrabold block">BlackTicket Wallet Credits</span>
                      <span className="text-[10px] text-muted-foreground">Available balance: {formatPrice(user.walletBalance)}</span>
                    </div>
                  </div>
                  {user.walletBalance < totalAmount && (
                    <span className="text-[9px] font-bold uppercase text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                      Low Credits
                    </span>
                  )}
                </button>
              )}

              {/* Online Cards/UPI Gateway */}
              <button
                type="button"
                onClick={() => setPayMethod("gateway")}
                className={`flex w-full items-center justify-between p-4 rounded-xl border text-left transition-all ${
                  payMethod === "gateway" 
                    ? "border-primary bg-primary/5 text-primary shadow-[0_0_12px_rgba(255,229,0,0.04)]" 
                    : "border-border bg-card/30 text-foreground hover:border-primary/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CreditCard className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="text-xs font-extrabold block">Razorpay / UPI / NetBanking</span>
                    <span className="text-[10px] text-muted-foreground">Cards, NetBanking, GPay, PhonePe</span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Secure Note */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-secondary/30 border border-border/80 text-[10px] text-muted-foreground leading-normal">
            <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <p>
              Your payment is processed through a bank-grade secured SSL connection. We operate a strictly audited escrow system, protecting your payment against ticket fraud.
            </p>
          </div>

        </div>

        {/* Right column: pricing and trigger */}
        <div className="space-y-6">
          
          <div className="rounded-2xl border border-primary/20 bg-card p-5 space-y-4 shadow-[0_0_20px_rgba(255,229,0,0.01)]">
            <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Order Summary</h3>
            
            <div className="space-y-3 text-xs border-b border-border pb-3.5">
              <div className="flex justify-between text-muted-foreground">
                <span>Resell Price</span>
                <span>{formatPrice(listing.sellingPrice)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Verification Fee</span>
                <span>{formatPrice(serviceFee)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-foreground uppercase">Total Cost</span>
              <span className="text-lg font-black text-foreground">{formatPrice(totalAmount)}</span>
            </div>

            <button
              onClick={handlePayment}
              disabled={paying || (payMethod === "wallet" && !!user && user.walletBalance < totalAmount)}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg disabled:opacity-50 disabled:scale-100 transition-transform active:scale-95"
            >
              {paying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" />
                  Securing Escrow...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-primary-foreground" />
                  Pay {formatPrice(totalAmount)}
                </>
              )}
            </button>
          </div>

          {/* Guarantee Warning */}
          <div className="rounded-2xl border border-border bg-card/25 p-4.5 text-[10px] text-muted-foreground leading-normal flex items-start gap-2">
            <CircleAlert className="h-4.5 w-4.5 text-accent shrink-0 mt-0.5" />
            <p>
              By paying, you acknowledge that ticket resale is final unless you file a dispute within <strong>30 minutes of showtime</strong> showing evidence of scanning failures or seat issues.
            </p>
          </div>

        </div>

      </div>
    </div>
  )
}
