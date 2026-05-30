"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useListingStore } from "../../lib/store/listingStore"
import { useAuthStore } from "../../lib/store/authStore"
import { formatPrice, formatDate } from "../../lib/utils"
import { 
  ArrowLeft, 
  Coins, 
  Lock, 
  Download, 
  ArrowUpRight, 
  ArrowDownLeft, 
  HelpCircle,
  Clock,
  CheckCircle,
  CircleAlert
} from "lucide-react"

export default function WalletPage() {
  const { transactions } = useListingStore()
  const { user, addNotification } = useAuthStore()

  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [withdrawing, setWithdrawing] = useState(false)

  // Filter transactions for current logged in user
  const userTxns = transactions.filter((t) => t.userId === user?.id)

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(withdrawAmount)
    if (!user || !amt || amt <= 0 || amt > user.walletBalance) {
      alert("Invalid withdraw request. Please enter a valid available balance.")
      return
    }

    setWithdrawing(true)

    setTimeout(() => {
      // Deduct balance and add system log
      useAuthStore.setState((state) => {
        if (!state.user) return state
        return {
          user: {
            ...state.user,
            walletBalance: Math.max(0, state.user.walletBalance - amt)
          }
        }
      })

      // Add transaction record
      useListingStore.setState((state) => {
        const payoutTxn: any = {
          id: `txn-${Date.now()}`,
          userId: user.id,
          amount: amt,
          type: "debit",
          status: "completed",
          description: `Withdraw payout to bank account (IMPS)`,
          timestamp: new Date().toISOString()
        }
        return {
          transactions: [payoutTxn, ...state.transactions]
        }
      })

      addNotification(
        "Withdrawal Processed",
        `Your payout withdrawal of ${formatPrice(amt)} has been initiated to your registered bank account. Will reflect within 2 hours.`,
        "success"
      )

      setWithdrawing(false)
      setWithdrawAmount("")
      alert(`Withdrawal of ${formatPrice(amt)} initiated successfully via instant bank transfer (IMPS)!`)
    }, 1200)
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border/60 pb-4">
        <div>
          <span className="text-[10px] font-black uppercase text-primary tracking-wider">Financial Hub</span>
          <h1 className="text-xl font-black uppercase tracking-tight text-foreground">My Digital Wallet</h1>
        </div>
        <Link href="/dashboard" className="text-xs font-bold text-primary hover:underline">
          Dashboard
        </Link>
      </div>

      {/* Balance Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Available Wallet Balance */}
        <div className="rounded-2xl border border-primary/20 bg-card p-5 space-y-4 shadow-[0_0_20px_rgba(255,229,0,0.02)]">
          <div className="flex items-center gap-2 text-primary">
            <Coins className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-wider">Available Resell Payouts</span>
          </div>

          <div>
            <span className="text-[9px] text-muted-foreground block uppercase font-bold">Total Withdrawable</span>
            <span className="text-3xl font-black text-foreground tracking-tight">
              {formatPrice(user?.walletBalance || 0)}
            </span>
          </div>

          {/* Withdraw form */}
          <form onSubmit={handleWithdraw} className="flex gap-2">
            <input
              type="number"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder="Enter amount (₹)"
              max={user?.walletBalance || 0}
              className="flex-1 h-9 rounded-lg border border-border bg-secondary/50 px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
            />
            <button
              type="submit"
              disabled={withdrawing || !withdrawAmount || parseFloat(withdrawAmount) <= 0}
              className="h-9 rounded-lg bg-primary text-primary-foreground font-black text-xs px-4 uppercase tracking-wider disabled:opacity-50"
            >
              {withdrawing ? "Processing..." : "Withdraw"}
            </button>
          </form>
        </div>

        {/* Escrow Locked balance */}
        <div className="rounded-2xl border border-border bg-card/45 p-5 space-y-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Lock className="h-5 w-5 text-primary text-glow" />
            <span className="text-[10px] font-black uppercase tracking-wider text-foreground">Secure Escrow Holding</span>
          </div>

          <div>
            <span className="text-[9px] text-muted-foreground block uppercase font-bold">Locked Until Showtime Clearance</span>
            <span className="text-3xl font-black text-foreground tracking-tight">
              {formatPrice(user?.escrowBalance || 0)}
            </span>
          </div>

          <div className="rounded-lg bg-secondary/40 p-2.5 border border-border/80 text-[10px] text-muted-foreground leading-normal flex items-start gap-2">
            <Clock className="h-4.5 w-4.5 text-primary shrink-0 mt-0.5" />
            <p>
              Funds from ticket sales are held in secure escrow. Escrow releases payouts automatically <strong>30 minutes post-showtime</strong> if no disputes are raised by buyers.
            </p>
          </div>
        </div>

      </div>

      {/* Transaction History table */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Transaction Logs</h3>

        {userTxns.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card/10 py-12 text-center text-xs text-muted-foreground">
            No transaction records found.
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card/25 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-secondary/40 text-[9px] font-black uppercase text-muted-foreground tracking-wider">
                    <th className="p-3">Reference ID</th>
                    <th className="p-3">Activity</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Value</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {userTxns.map((txn) => {
                    const isCredit = txn.type === "credit" || txn.type === "escrow_release"
                    const isHold = txn.type === "escrow_hold"
                    const isRefund = txn.type === "refund"

                    return (
                      <tr key={txn.id} className="hover:bg-secondary/20 font-semibold">
                        <td className="p-3 font-mono font-bold text-foreground text-[10px]">{txn.id}</td>
                        <td className="p-3 text-[11px] leading-normal text-muted-foreground">{txn.description}</td>
                        <td className="p-3">
                          <span className={`text-[9px] font-black uppercase flex items-center gap-1 ${
                            isCredit ? "text-primary" : isHold ? "text-primary/75" : isRefund ? "text-primary" : "text-accent"
                          }`}>
                            {isCredit ? (
                              <ArrowDownLeft className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            )}
                            {txn.type}
                          </span>
                        </td>
                        <td className="p-3 font-black text-foreground">
                          {isCredit ? "+" : "-"}{formatPrice(txn.amount)}
                        </td>
                        <td className="p-3 text-[10px] text-muted-foreground">{formatDate(txn.timestamp)}</td>
                        <td className="p-3">
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                            txn.status === "completed" 
                              ? "bg-primary/10 border-primary/20 text-primary" 
                              : "bg-secondary border-border text-muted-foreground"
                          }`}>
                            {txn.status}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}
