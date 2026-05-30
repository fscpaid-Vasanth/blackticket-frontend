"use client"

import React, { useState } from "react"
import { useListingStore } from "../../../lib/store/listingStore"
import { useAuthStore } from "../../../lib/store/authStore"
import { formatPrice, formatDate } from "../../../lib/utils"
import { 
  CheckSquare, 
  MapPin, 
  Armchair, 
  Check, 
  X, 
  Info, 
  Eye,
  UserCheck,
  CircleAlert,
  Loader2
} from "lucide-react"

export default function TicketVerificationPage() {
  const { listings, verifyListing } = useListingStore()
  const { addNotification } = useAuthStore()

  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState("")

  // Filter listings for 'pending' status
  const pendingTickets = listings.filter((l) => l.status === "pending")

  const handleApprove = (id: string, movieName: string) => {
    verifyListing(id, "active")
    addNotification(
      "Ticket Approved",
      `Resale ticket listed for '${movieName}' has been successfully verified and is now live.`,
      "success"
    )
    alert(`Ticket resale listed successfully! Movie: ${movieName}`)
  }

  const handleReject = () => {
    if (!rejectingId) return
    const ticket = listings.find((l) => l.id === rejectingId)
    if (!ticket) return

    verifyListing(rejectingId, "rejected", rejectReason)
    addNotification(
      "Ticket Rejected",
      `Resale ticket listed for '${ticket.movieName}' was rejected: ${rejectReason || "Failed barcode validation"}.`,
      "alert"
    )
    
    setRejectingId(null)
    setRejectReason("")
    alert("Ticket listing rejected and flagged in system logs.")
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="border-b border-border/60 pb-4">
        <span className="text-[10px] font-black uppercase text-accent tracking-wider font-sans">Moderation Desk</span>
        <h1 className="text-xl font-black uppercase tracking-tight text-foreground">Ticket Verification Queue</h1>
      </div>

      {pendingTickets.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card/10 py-16 text-center">
          <Check className="mx-auto h-8 w-8 text-primary animate-bounce bg-primary/10 border border-primary/20 rounded-full p-1" />
          <h3 className="mt-4 text-sm font-extrabold text-foreground">Queue Completed</h3>
          <p className="mt-1 text-xs text-muted-foreground font-semibold">All uploaded ticket resales are currently reviewed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingTickets.map((ticket) => (
            <div 
              key={ticket.id} 
              className="rounded-2xl border border-border bg-card/25 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              
              {/* Left Side: Cinema details */}
              <div className="flex gap-4">
                <div className="h-16 w-12 rounded bg-secondary overflow-hidden border border-border shrink-0">
                  <img src={ticket.moviePoster} alt={ticket.movieName} className="h-full w-full object-cover" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-foreground uppercase">{ticket.movieName}</h3>
                    <span className="text-[8px] font-black uppercase bg-secondary border border-border px-1.5 py-0.5 rounded">
                      ID: {ticket.id}
                    </span>
                  </div>

                  <p className="text-[10px] text-muted-foreground font-bold flex items-center gap-0.5">
                    <MapPin className="h-3 w-3 text-primary" />
                    {ticket.theatreName} ({ticket.city})
                  </p>
                  
                  <div className="flex items-center gap-2 text-[10px] text-foreground font-black">
                    <span>Date: {ticket.date}</span>
                    <span>•</span>
                    <span>Showtime: {ticket.showtime}</span>
                  </div>
                </div>
              </div>

              {/* Center Specs: Seats and prices */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-xs text-left w-full md:w-auto">
                <div className="space-y-1">
                  <span className="text-[9px] font-black uppercase text-muted-foreground block">Seats listed</span>
                  <span className="font-extrabold text-foreground block">{ticket.seats.join(", ")}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-black uppercase text-muted-foreground block">Pricing</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-black text-primary">{formatPrice(ticket.sellingPrice)}</span>
                    <span className="text-[10px] text-muted-foreground line-through">{formatPrice(ticket.originalPrice)}</span>
                  </div>
                </div>
                <div className="space-y-1 col-span-2 md:col-span-1">
                  <span className="text-[9px] font-black uppercase text-muted-foreground block">Reseller profile</span>
                  <span className="font-extrabold text-foreground flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 text-primary" />
                    {ticket.sellerName} ({ticket.sellerTrustScore}% trust)
                  </span>
                </div>
              </div>

              {/* Right Side Actions */}
              <div className="flex gap-2.5 w-full md:w-auto border-t border-border/40 md:border-none pt-4 md:pt-0">
                <button
                  onClick={() => handleApprove(ticket.id, ticket.movieName)}
                  className="flex-1 md:flex-none h-9 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase px-4 flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Check className="h-4.5 w-4.5" />
                  Approve
                </button>
                <button
                  onClick={() => setRejectingId(ticket.id)}
                  className="flex-1 md:flex-none h-9 rounded-xl bg-secondary border border-border text-foreground hover:border-accent/40 font-black text-xs uppercase px-4 flex items-center justify-center gap-1.5"
                >
                  <X className="h-4.5 w-4.5" />
                  Reject
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* REJECT FORM MODAL */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
            
            <div className="space-y-1">
              <h3 className="text-sm font-black uppercase text-foreground flex items-center gap-1.5 text-glow-red">
                <CircleAlert className="h-4.5 w-4.5 text-accent" />
                Reject and Flag Ticket listing
              </h3>
              <p className="text-[10px] text-muted-foreground">Select a rejection reason. The seller will be notified.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider font-sans">Reason details</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="E.g. Barcode scan shows ticket already claimed. File authenticity mismatch..."
                rows={3}
                required
                className="w-full rounded-lg border border-border bg-secondary/50 p-2.5 text-xs font-bold text-foreground outline-none"
              />
            </div>

            <div className="flex gap-4 pt-1">
              <button
                type="button"
                onClick={() => setRejectingId(null)}
                className="flex-1 h-9 rounded-xl bg-secondary border border-border text-foreground font-black text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={rejectReason.trim() === ""}
                className="flex-1 h-9 rounded-xl bg-accent text-white font-black text-xs uppercase shadow-lg shadow-accent/15"
              >
                Submit Rejection
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
