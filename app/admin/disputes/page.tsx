"use client"

import React, { useState } from "react"
import { useListingStore } from "../../../lib/store/listingStore"
import { useAuthStore } from "../../../lib/store/authStore"
import { formatPrice, formatDate } from "../../../lib/utils"
import { 
  MessageSquareOff, 
  CircleAlert, 
  Check, 
  Scale, 
  Send, 
  HelpCircle,
  ThumbsUp,
  ThumbsDown,
  Info
} from "lucide-react"

export default function AdminDisputesPage() {
  const { disputes, resolveDispute } = useListingStore()
  const { addNotification } = useAuthStore()

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(
    disputes.length > 0 ? disputes[0].id : null
  )
  const [adminNote, setAdminNote] = useState("")

  const selectedCase = disputes.find((d) => d.id === selectedCaseId)

  const handleMediate = (action: "refund_buyer" | "release_seller") => {
    if (!selectedCase) return

    resolveDispute(selectedCase.id, action)

    // Notify Buyer and Seller
    addNotification(
      `Dispute ${selectedCase.id} Resolved`,
      `The dispute case regarding '${selectedCase.movieName}' was mediated: ${
        action === "refund_buyer" ? "Buyer refunded 100%" : "Escrow payout released to seller"
      }.`,
      "info"
    )

    alert(`Case resolved successfully! Decision: ${
      action === "refund_buyer" ? "Refund issued to Buyer" : "Escrow released to Seller"
    }`)
  }

  const handleSendAdminMediationText = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCase || adminNote.trim() === "") return

    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: "system-admin",
      senderName: "Vikram Rathore (Admin)",
      senderRole: "admin" as const,
      message: adminNote,
      timestamp: new Date().toISOString(),
    }

    useListingStore.setState((state) => ({
      disputes: state.disputes.map((d) =>
        d.id === selectedCase.id
          ? {
              ...d,
              messages: [...d.messages, newMsg],
              updatedAt: new Date().toISOString(),
            }
          : d
      ),
    }))

    setAdminNote("")
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="border-b border-border/60 pb-4">
        <span className="text-[10px] font-black uppercase text-accent tracking-wider font-sans">Arbitration Desk</span>
        <h1 className="text-xl font-black uppercase tracking-tight text-foreground">Dispute Resolution Center</h1>
      </div>

      {disputes.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card/10 py-16 text-center text-xs text-muted-foreground">
          No open disputes currently recorded.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left panel: dispute claims list */}
          <div className="lg:col-span-1 space-y-3.5">
            <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider block">Conflict Tickets</span>
            
            <div className="space-y-2">
              {disputes.map((d) => {
                const isSelected = d.id === selectedCaseId
                const isOpen = d.status === "open"

                return (
                  <button
                    key={d.id}
                    onClick={() => setSelectedCaseId(d.id)}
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
                    <span className="text-[10px] text-muted-foreground block font-bold mt-0.5">Escrow: {formatPrice(d.amount)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right panel: Arbitration Claim panel */}
          <div className="lg:col-span-2 space-y-4">
            {selectedCase ? (
              <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
                
                {/* Header detail */}
                <div className="border-b border-border pb-3 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <h3 className="text-sm font-black text-foreground uppercase">Case ID: {selectedCase.id} Details</h3>
                    <p className="text-[10px] text-muted-foreground font-bold mt-0.5">
                      Conflict amount: <span className="text-foreground">{formatPrice(selectedCase.amount)}</span> | Category: <span className="text-primary font-black uppercase">{selectedCase.issueCategory.replace("_", " ")}</span>
                    </p>
                  </div>
                  
                  <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                    selectedCase.status.startsWith("resolved")
                      ? "bg-primary/10 border-primary/20 text-primary"
                      : "bg-accent/15 border border-accent/20 text-accent"
                  }`}>
                    Status: {selectedCase.status}
                  </span>
                </div>

                {/* Evidence claimant description */}
                <div className="bg-secondary/30 p-3.5 rounded-xl border border-border text-xs text-muted-foreground leading-relaxed">
                  <span className="font-extrabold text-foreground block mb-0.5">Buyer Claim Evidence:</span>
                  "{selectedCase.description}"
                </div>

                {/* Live Mediation dialogue chats */}
                <div className="space-y-3.5 border-t border-border pt-4">
                  <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider block">Adjudication Chat Timeline</span>
                  
                  <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                    {selectedCase.messages.map((m) => {
                      const isAdmin = m.senderRole === "admin"
                      const isSystem = m.senderId === "system"

                      return (
                        <div 
                          key={m.id} 
                          className={`flex flex-col max-w-[85%] ${
                            isAdmin 
                              ? "mx-auto bg-accent/5 border border-accent/15 rounded-xl p-3 text-center text-accent text-[11px] font-bold" 
                              : isSystem
                              ? "mx-auto bg-secondary/80 border border-border p-2.5 rounded-lg text-center text-muted-foreground text-[10px]"
                              : "mr-auto bg-secondary/30 border border-border rounded-2xl rounded-tl-none p-3 text-left"
                          }`}
                        >
                          {!isAdmin && !isSystem && (
                            <span className="text-[9px] font-black text-muted-foreground block mb-0.5">
                              {m.senderName} ({m.senderRole})
                            </span>
                          )}
                          <p className="text-xs text-foreground leading-normal">{m.message}</p>
                        </div>
                      )
                    })}
                  </div>

                  {/* Admin notes submit form */}
                  {selectedCase.status === "open" && (
                    <form onSubmit={handleSendAdminMediationText} className="flex gap-2 border-t border-border/40 pt-3">
                      <input
                        type="text"
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                        placeholder="Type mediation notes or warnings here..."
                        required
                        className="flex-1 h-9 rounded-lg border border-border bg-secondary/50 px-2.5 text-xs font-bold text-foreground outline-none"
                      />
                      <button
                        type="submit"
                        className="h-9 w-9 rounded-lg bg-accent text-white flex items-center justify-center shrink-0"
                      >
                        <Send className="h-4.5 w-4.5" />
                      </button>
                    </form>
                  )}
                </div>

                {/* Final Arbitration decision buttons */}
                {selectedCase.status === "open" && (
                  <div className="border-t border-border pt-4 space-y-3">
                    <span className="text-[9px] font-black uppercase text-accent tracking-wider block flex items-center gap-1.5">
                      <Scale className="h-4 w-4" />
                      Arbitration Decision Desk
                    </span>

                    <div className="flex gap-4">
                      <button
                        onClick={() => handleMediate("refund_buyer")}
                        className="flex-1 h-10 rounded-xl bg-accent text-white font-black text-xs uppercase shadow-md flex items-center justify-center gap-1.5"
                      >
                        <ThumbsDown className="h-4.5 w-4.5" />
                        Refund Buyer (100%)
                      </button>
                      <button
                        onClick={() => handleMediate("release_seller")}
                        className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase shadow-md flex items-center justify-center gap-1.5"
                      >
                        <ThumbsUp className="h-4.5 w-4.5" />
                        Release Payout to Seller
                      </button>
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card/10 py-16 text-center text-xs text-muted-foreground">
                Select an arbitration ticket from the sidebar to review evidence.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  )
}
