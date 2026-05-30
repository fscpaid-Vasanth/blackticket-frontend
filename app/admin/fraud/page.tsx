"use client"

import React from "react"
import { useListingStore } from "../../../lib/store/listingStore"
import { formatDate } from "../../../lib/utils"
import { 
  ShieldAlert, 
  MapPin, 
  Tv, 
  Lock, 
  AlertTriangle, 
  Info,
  UserX,
  UserCheck
} from "lucide-react"

export default function FraudMonitoringPage() {
  const { fraudLogs, freezeUser } = useListingStore()

  const handleFreeze = (userId: string, name: string) => {
    freezeUser(userId, true)
    alert(`Account for ${name} has been frozen successfully. All active listings are hidden and wallet holds locked.`)
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="border-b border-border/60 pb-4">
        <span className="text-[10px] font-black uppercase text-accent tracking-wider font-sans">Shield Guards</span>
        <h1 className="text-xl font-black uppercase tracking-tight text-foreground">Anti-Fraud Log Center</h1>
      </div>

      {/* Overview brief */}
      <div className="rounded-2xl bg-accent/5 border border-accent/25 p-4 text-xs text-muted-foreground leading-relaxed flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-accent shrink-0 mt-0.5" />
        <div>
          <span className="font-extrabold text-foreground block">Real-time Session Fingerprinting Active</span>
          We automatically monitor platform activities including screenshot attempts inside ticket viewers, duplicate upload matches, rapid seat edits, and cross-subnet IP swaps. Lock profiles instantly to protect funds in escrow.
        </div>
      </div>

      {/* Fraud alerts list */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Suspicious Activity Logs</h3>

        {fraudLogs.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card/10 py-12 text-center text-xs text-muted-foreground">
            Zero fraud anomalies flagged today.
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card/25 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-secondary/40 text-[9px] font-black uppercase text-muted-foreground tracking-wider">
                    <th className="p-3">Suspect Account</th>
                    <th className="p-3">Activity Triggered</th>
                    <th className="p-3">Risk Level</th>
                    <th className="p-3">Device Specs</th>
                    <th className="p-3">IP Address</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3 text-right">Emergency Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {fraudLogs.map((log) => {
                    const isHigh = log.riskScore === "high"
                    const isMed = log.riskScore === "medium"

                    return (
                      <tr key={log.id} className="hover:bg-secondary/20 font-semibold">
                        <td className="p-3">
                          <span className="text-foreground block">{log.userName}</span>
                          <span className="text-[9px] font-mono text-muted-foreground">ID: {log.userId}</span>
                        </td>
                        <td className="p-3 text-[11px] leading-normal text-muted-foreground">
                          {log.description}
                        </td>
                        <td className="p-3">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                            isHigh 
                              ? "bg-accent/15 border-accent/20 text-accent" 
                              : isMed 
                              ? "bg-yellow-500/10 border-yellow-500/25 text-yellow-500" 
                              : "bg-secondary border-border text-muted-foreground"
                          }`}>
                            {log.riskScore}
                          </span>
                        </td>
                        <td className="p-3 text-muted-foreground text-[10px]">{log.deviceInfo}</td>
                        <td className="p-3 text-muted-foreground font-mono text-[10px]">{log.ipAddress}</td>
                        <td className="p-3 text-muted-foreground text-[10px]">{formatDate(log.timestamp)}</td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleFreeze(log.userId, log.userName)}
                            className="inline-flex h-7 items-center justify-center gap-1 rounded-lg bg-accent/15 border border-accent/25 hover:bg-accent hover:text-white text-accent font-black text-[9px] uppercase px-2.5 transition-colors"
                          >
                            <UserX className="h-3 w-3" />
                            Freeze Profile
                          </button>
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
