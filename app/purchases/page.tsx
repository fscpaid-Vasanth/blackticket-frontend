"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useListingStore } from "../../lib/store/listingStore"
import { useAuthStore } from "../../lib/store/authStore"
import { formatPrice, formatDate } from "../../lib/utils"
import { 
  ArrowLeft, 
  MapPin, 
  Armchair, 
  Clock, 
  Download, 
  Eye, 
  ShieldCheck, 
  CircleAlert, 
  MessageSquareWarning, 
  X,
  Sparkles,
  ExternalLink
} from "lucide-react"

export default function PurchasesPage() {
  const { orders, reportIssue, confirmTicketSuccess } = useListingStore()
  const { user } = useAuthStore()

  const [selectedOrder, setSelectedOrder] = useState<typeof orders[0] | null>(null)
  
  // Dispute Modal state
  const [showDisputeModal, setShowDisputeModal] = useState(false)
  const [disputeCategory, setDisputeCategory] = useState<"already_used" | "wrong_ticket" | "invalid_showtime" | "other">("already_used")
  const [disputeDesc, setDisputeDesc] = useState("")

  // Filter orders for the logged-in user
  const buyerOrders = orders.filter((o) => o.buyerId === user?.id)

  const handleOpenTicketViewer = (order: typeof orders[0]) => {
    // Simulate open tracking
    order.opensCount += 1
    order.lastOpenedAt = new Date().toISOString()
    setSelectedOrder(order)
  }

  const handleDownloadTicket = (order: typeof orders[0]) => {
    // Simulate download tracking
    order.downloadsCount += 1
    alert(`Downloaded PDF ticket! Transaction watermark applied: "${order.watermarkText}"`)
  }

  const handleFileDispute = () => {
    if (!selectedOrder) return
    reportIssue(selectedOrder.id, disputeCategory, disputeDesc)
    setShowDisputeModal(false)
    setDisputeDesc("")
    
    // Close viewer and refresh state
    setSelectedOrder(null)
    alert("Dispute raised. The seller payout is frozen. BlackTicket Admin team will review and resolve this within 30 minutes.")
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border/60 pb-4">
        <div>
          <span className="text-[10px] font-black uppercase text-primary tracking-wider">Buyer Center</span>
          <h1 className="text-xl font-black uppercase tracking-tight text-foreground">My Purchased Tickets</h1>
        </div>
        <Link href="/dashboard" className="text-xs font-bold text-primary hover:underline">
          Back to Dashboard
        </Link>
      </div>

      {buyerOrders.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card/10 py-16 text-center">
          <CircleAlert className="mx-auto h-8 w-8 text-muted-foreground animate-bounce" />
          <h3 className="mt-4 text-sm font-extrabold text-foreground">No purchased tickets</h3>
          <p className="mt-1 text-xs text-muted-foreground font-semibold">Buy a resale ticket to view it here.</p>
          <Link href="/listings" className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 bg-primary text-primary-foreground font-black text-xs px-4 rounded-xl uppercase tracking-wider">
            Browse Resales
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {buyerOrders.map((order) => {
            const isCompleted = order.status === "completed"
            const isDisputed = order.status === "disputed"

            return (
              <div 
                key={order.id} 
                className="rounded-2xl border border-border bg-card/25 p-4.5 space-y-4 hover:border-primary/30 transition-all shadow-md"
              >
                {/* Header info */}
                <div className="flex gap-4 border-b border-border pb-3.5">
                  <div className="h-16 w-12 rounded bg-secondary overflow-hidden border border-border shrink-0">
                    <img src={order.moviePoster} alt={order.movieName} className="h-full w-full object-cover" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black uppercase text-primary tracking-wider">TXN: {order.id}</span>
                      
                      {/* Status Badge */}
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                        isCompleted 
                          ? "bg-primary/10 border-primary/20 text-primary" 
                          : isDisputed 
                          ? "bg-accent/15 border-accent/20 text-accent" 
                          : "bg-secondary text-muted-foreground border-border/80"
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    
                    <h3 className="text-sm font-black text-foreground leading-normal">{order.movieName}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold flex items-center gap-0.5">
                      <MapPin className="h-3 w-3 text-primary" />
                      {order.theatreName}
                    </p>
                  </div>
                </div>

                {/* Seats and Timing specs */}
                <div className="grid grid-cols-3 gap-2 py-1 text-center text-xs">
                  <div className="bg-secondary/40 p-2 rounded-xl border border-border/40">
                    <span className="text-[8px] font-black text-muted-foreground block uppercase">Date</span>
                    <span className="font-extrabold text-foreground">{order.date.split("-").slice(1).join("-")}</span>
                  </div>
                  <div className="bg-secondary/40 p-2 rounded-xl border border-border/40">
                    <span className="text-[8px] font-black text-muted-foreground block uppercase">Showtime</span>
                    <span className="font-extrabold text-foreground">{order.showtime}</span>
                  </div>
                  <div className="bg-secondary/40 p-2 rounded-xl border border-border/40">
                    <span className="text-[8px] font-black text-muted-foreground block uppercase">Seats</span>
                    <span className="font-black text-primary line-clamp-1">{order.seats.join(", ")}</span>
                  </div>
                </div>

                {/* CTAs */}
                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => handleOpenTicketViewer(order)}
                    className="flex-1 flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-md hover:scale-[1.01] transition-transform"
                  >
                    <Eye className="h-4 w-4" />
                    Open Ticket Viewer
                  </button>
                  <button
                    onClick={() => handleDownloadTicket(order)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/60 border border-border text-foreground hover:bg-secondary transition-colors"
                    title="Download Watermarked PDF"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* SECURE TICKET VIEWER OVERLAY MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-6">
            
            {/* Close button */}
            <button 
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/50 text-foreground hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header branding */}
            <div className="text-center">
              <span className="text-[9px] font-black uppercase text-primary tracking-wider flex items-center justify-center gap-1.5 animate-pulse">
                <Sparkles className="h-3 w-3" />
                SECURE WATERMARKED VIEWER
              </span>
              <h2 className="text-sm font-black text-foreground uppercase mt-1">
                {selectedOrder.movieName}
              </h2>
            </div>

            {/* Security Tracker */}
            <div className="rounded-xl bg-secondary/50 p-2.5 border border-border/80 text-[10px] text-muted-foreground text-center font-bold">
              👁️ Opens Counter: <span className="text-foreground font-black">{selectedOrder.opensCount}</span> | 
              📥 Downloads: <span className="text-foreground font-black">{selectedOrder.downloadsCount}</span>
            </div>

            {/* THE TICKET WITH WATERMARK OVERLAY */}
            <div className="relative rounded-xl border border-border bg-white p-5 flex flex-col items-center justify-center gap-4 text-black overflow-hidden shadow-lg select-none">
              
              {/* WATERMARK STAMP */}
              <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center select-none opacity-15 rotate-[-25deg]">
                <span className="text-xl font-black uppercase tracking-widest text-black text-center whitespace-pre border-4 border-black p-3 rounded-xl border-dashed">
                  {selectedOrder.watermarkText}
                </span>
              </div>

              {/* Cinema info header */}
              <div className="text-center space-y-1.5 z-0">
                <h4 className="text-xs font-black uppercase tracking-wide">{selectedOrder.theatreName}</h4>
                <p className="text-[10px] font-bold text-zinc-500">RESALE TRANSACTION TICKET</p>
              </div>

              {/* QR Code */}
              <div className="relative h-40 w-40 border border-zinc-200 p-2 rounded-lg bg-white shadow-sm flex items-center justify-center z-0">
                {/* Standard Mock QR */}
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" 
                  alt="Secure QR" 
                  className="h-full w-full object-contain" 
                />
              </div>

              {/* Show specs */}
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-[10px] font-extrabold border-t border-zinc-200 pt-3 w-full text-center z-0">
                <div>
                  <span className="text-zinc-400 block text-[8px] uppercase tracking-wider">Seats Row</span>
                  <span className="text-zinc-800">{selectedOrder.seats.join(", ")}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[8px] uppercase tracking-wider">Showtime</span>
                  <span className="text-zinc-800">{selectedOrder.showtime}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-zinc-400 block text-[8px] uppercase tracking-wider">Transaction code</span>
                  <span className="text-zinc-800 tracking-wider font-mono">{selectedOrder.transactionId}</span>
                </div>
              </div>
            </div>

            {/* Actions panel */}
            <div className="flex gap-4">
              {/* Showtime Success Confirmation */}
              {selectedOrder.status === "pending" && (
                <button
                  onClick={() => {
                    confirmTicketSuccess(selectedOrder.id)
                    setSelectedOrder(null)
                    alert("Ticket entry confirmed. Escrow payment released to seller. Thank you!")
                  }}
                  className="flex-1 h-9 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="h-4.5 w-4.5 text-primary-foreground" />
                  Confirm Entry Success
                </button>
              )}

              {/* Dispute Button */}
              {selectedOrder.status !== "disputed" && selectedOrder.status !== "refunded" && (
                <button
                  onClick={() => setShowDisputeModal(true)}
                  className="flex-1 h-9 rounded-xl bg-secondary border border-border text-foreground hover:border-accent/40 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <MessageSquareWarning className="h-4.5 w-4.5" />
                  Report Issue
                </button>
              )}

              {selectedOrder.status === "disputed" && (
                <div className="w-full text-center py-2.5 rounded-xl bg-accent/10 border border-accent/25 text-[10px] font-black text-accent uppercase flex items-center justify-center gap-1.5">
                  <CircleAlert className="h-4 w-4" />
                  Dispute Under Review
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* DISPUTE CREATOR MODAL */}
      {showDisputeModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
            
            <div className="space-y-1">
              <h3 className="text-sm font-black uppercase text-foreground flex items-center gap-1.5 text-glow-red">
                <MessageSquareWarning className="h-4.5 w-4.5 text-accent" />
                Report Resale Entry Issue
              </h3>
              <p className="text-[10px] text-muted-foreground">Filing a dispute freezes seller payouts instantly for admin reviews.</p>
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Select Category</label>
              <select
                value={disputeCategory}
                onChange={(e) => setDisputeCategory(e.target.value as any)}
                className="h-9 w-full rounded-lg border border-border bg-secondary/50 px-2.5 text-xs font-bold text-foreground outline-none cursor-pointer"
              >
                <option value="already_used" className="bg-card">QR already scanned / scanned out</option>
                <option value="wrong_ticket" className="bg-card">Seats occupied / wrong ticket details</option>
                <option value="invalid_showtime" className="bg-card">Incorrect show date or time specs</option>
                <option value="other" className="bg-card">Other theatre/listing discrepancies</option>
              </select>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Evidence Description</label>
              <textarea
                value={disputeDesc}
                onChange={(e) => setDisputeDesc(e.target.value)}
                placeholder="Please describe exactly what happened at the cinema gate. If you have receipt denials, specify details..."
                rows={4}
                required
                className="w-full rounded-lg border border-border bg-secondary/50 p-2.5 text-xs font-bold text-foreground outline-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-1">
              <button
                type="button"
                onClick={() => setShowDisputeModal(false)}
                className="flex-1 h-9 rounded-xl bg-secondary border border-border text-foreground font-black text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFileDispute}
                disabled={disputeDesc.trim() === ""}
                className="flex-1 h-9 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase shadow-lg shadow-primary/10"
              >
                Submit Dispute
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
