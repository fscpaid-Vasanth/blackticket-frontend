"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useListingStore } from "../../lib/store/listingStore"
import { useAuthStore } from "../../lib/store/authStore"
import { formatPrice, formatDate } from "../../lib/utils"
import { 
  ArrowLeft, 
  MessageSquareWarning, 
  Send, 
  CircleAlert, 
  CheckCircle, 
  User, 
  Info,
  ShieldCheck,
  Scale
} from "lucide-react"

export default function DisputeCenterPage() {
  const { disputes } = useListingStore()
  const { user } = useAuthStore()

  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(
    disputes.length > 0 ? disputes[0].id : null
  )
  const [chatMessage, setChatMessage] = useState("")

  // Filter disputes where current user is involved
  const userDisputes = disputes.filter(
    (d) => d.buyerId === user?.id || d.sellerId === user?.id
  )

  const selectedDispute = disputes.find((d) => d.id === selectedDisputeId)

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !selectedDispute || chatMessage.trim() === "") return

    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      message: chatMessage,
      timestamp: new Date().toISOString(),
    }

    // Direct store mutation for live mock updates
    useListingStore.setState((state) => ({
      disputes: state.disputes.map((d) =>
        d.id === selectedDispute.id
          ? {
              ...d,
              messages: [...d.messages, newMsg],
              updatedAt: new Date().toISOString(),
            }
          : d
      ),
    }))

    setChatMessage("")
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border/60 pb-4">
        <div>
          <span className="text-[10px] font-black uppercase text-primary tracking-wider">Safety Hub</span>
          <h1 className="text-xl font-black uppercase tracking-tight text-foreground">Dispute Resolution Desk</h1>
        </div>
        <Link href="/dashboard" className="text-xs font-bold text-primary hover:underline">
          Dashboard
        </Link>
      </div>

      {userDisputes.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card/10 py-16 text-center">
          <CheckCircle className="mx-auto h-8 w-8 text-primary animate-bounce" />
          <h3 className="mt-4 text-sm font-extrabold text-foreground">Zero Disputes Raised</h3>
          <p className="mt-1 text-xs text-muted-foreground font-semibold">Your transactions have all processed with 100% satisfaction.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left panel: disputes list */}
          <div className="lg:col-span-1 space-y-3">
            <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider block">Dispute Case list</span>
            
            <div className="space-y-2">
              {userDisputes.map((d) => {
                const isSelected = d.id === selectedDisputeId
                const isOpen = d.status === "open"
                
                return (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDisputeId(d.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      isSelected 
                        ? "border-primary bg-primary/5 text-primary shadow-[0_0_10px_rgba(255,229,0,0.03)]" 
                        : "border-border bg-card/20 text-foreground hover:border-primary/20"
                    }`}
                  >
                    <div className="flex justify-between items-center text-[9px] font-black uppercase mb-1">
                      <span>Case ID: {d.id}</span>
                      <span className={`px-1.5 py-0.5 rounded ${
                        isOpen ? "bg-accent/15 border border-accent/20 text-accent" : "bg-secondary border border-border text-muted-foreground"
                      }`}>
                        {d.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-black text-foreground line-clamp-1">{d.movieName}</h4>
                    <p className="text-[10px] text-muted-foreground font-semibold mt-0.5">{d.showtime} showtime | {formatPrice(d.amount)}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right panel: Active dispute chat timeline details */}
          <div className="lg:col-span-2 space-y-4">
            {selectedDispute ? (
              <div className="rounded-2xl border border-border bg-card p-5 space-y-5 relative">
                
                {/* Header detail */}
                <div className="border-b border-border pb-3 flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-black text-foreground uppercase">{selectedDispute.movieName} Resale Issue</h3>
                    <p className="text-[10px] text-muted-foreground font-bold mt-0.5">
                      Buyer: {selectedDispute.buyerName} | Seller: {selectedDispute.sellerName} | Frozen Escrow: {formatPrice(selectedDispute.amount)}
                    </p>
                  </div>
                  <span className="text-[10px] font-black uppercase text-primary border border-primary/20 bg-primary/10 py-1 px-2.5 rounded-lg">
                    {selectedDispute.issueCategory.replace("_", " ")}
                  </span>
                </div>

                {/* Evidence original text */}
                <div className="bg-secondary/40 p-3.5 rounded-xl border border-border/80 text-xs text-muted-foreground leading-relaxed">
                  <span className="font-extrabold text-foreground block mb-0.5">Original Dispute Claim:</span>
                  "{selectedDispute.description}"
                </div>

                {/* Chat window panel */}
                <div className="space-y-3.5 border-t border-border pt-4">
                  <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider block">Live Mediation Chat Room</span>
                  
                  {/* Messages timeline */}
                  <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1">
                    {selectedDispute.messages.map((m) => {
                      const isAdmin = m.senderRole === "admin"
                      const isMe = m.senderId === user?.id

                      return (
                        <div 
                          key={m.id} 
                          className={`flex flex-col max-w-[85%] ${
                            isAdmin 
                              ? "mx-auto bg-accent/5 border border-accent/15 rounded-xl p-3 text-center text-accent text-[11px] font-bold" 
                              : isMe 
                              ? "ml-auto bg-primary/10 border border-primary/20 rounded-2xl rounded-tr-none p-3 text-right" 
                              : "mr-auto bg-secondary/60 border border-border rounded-2xl rounded-tl-none p-3 text-left"
                          }`}
                        >
                          {!isAdmin && (
                            <span className="text-[9px] font-black text-muted-foreground block mb-0.5">
                              {m.senderName} ({m.senderRole})
                            </span>
                          )}
                          <p className="text-xs text-foreground leading-normal">{m.message}</p>
                        </div>
                      )
                    })}
                  </div>

                  {/* Input form */}
                  {selectedDispute.status === "open" && (
                    <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-border/60 pt-3">
                      <input
                        type="text"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Type evidence details or responses here..."
                        required
                        className="flex-1 h-9 rounded-lg border border-border bg-secondary/50 px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                      />
                      <button
                        type="submit"
                        className="h-9 w-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0 transition-transform active:scale-95"
                      >
                        <Send className="h-4.5 w-4.5" />
                      </button>
                    </form>
                  )}
                </div>

              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card/10 py-16 text-center text-xs text-muted-foreground">
                Select a dispute case from the sidebar to audit records.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  )
}
