"use client"

import React from "react"
import { useListingStore } from "../../../lib/store/listingStore"
import { formatPrice } from "../../../lib/utils"
import { 
  Ticket, 
  Coins, 
  MessageSquareWarning, 
  ShieldAlert, 
  Users, 
  TrendingUp,
  MapPin,
  CheckSquare
} from "lucide-react"

export default function AdminDashboardPage() {
  const { listings, disputes, fraudLogs, dashboardStats } = useListingStore()

  // Dynamic dashboard counts
  const totalCount = listings.length
  const pendingCount = listings.filter((l) => l.status === "pending").length
  const activeDisputesCount = disputes.filter((d) => d.status === "open").length
  const totalEscrow = listings
    .filter((l) => l.status === "sold") // mock representing active escrows
    .reduce((sum, l) => sum + l.sellingPrice, 0) + 1850 // pad with mock base

  const kpis = [
    {
      name: "Pending Audits",
      value: pendingCount,
      desc: "Tickets waiting verification",
      icon: CheckSquare,
      color: "text-primary bg-primary/10 border-primary/20",
    },
    {
      name: "Escrow Holding",
      value: formatPrice(totalEscrow),
      desc: "Funds secured in vault",
      icon: Coins,
      color: "text-primary bg-primary/10 border-primary/20",
    },
    {
      name: "Active Disputes",
      value: activeDisputesCount,
      desc: "Gate entry claim issues",
      icon: MessageSquareWarning,
      color: "text-accent bg-accent/15 border-accent/20",
    },
    {
      name: "Fraud Alerts",
      value: fraudLogs.length,
      desc: "Suspicious activities flagged",
      icon: ShieldAlert,
      color: "text-accent bg-accent/15 border-accent/20",
    },
  ]

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="border-b border-border/60 pb-4">
        <span className="text-[10px] font-black uppercase text-accent tracking-wider">Security Console</span>
        <h1 className="text-xl font-black uppercase tracking-tight text-foreground">Operational Overview</h1>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.name} className="rounded-2xl border border-border bg-card/25 p-4 space-y-3 shadow-sm">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider">{kpi.name}</span>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${kpi.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div>
                <span className="text-lg font-black text-foreground block tracking-tight">{kpi.value}</span>
                <span className="text-[10px] text-muted-foreground font-bold mt-0.5 block">{kpi.desc}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Analytical Charts Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Weekly platform revenue charts */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Weekly Resale Activity (INR)</h3>
          
          <div className="rounded-2xl border border-border bg-card/20 p-5 space-y-4">
            <div className="h-44 flex items-end gap-4 pt-4 pb-2 border-b border-border/50">
              {dashboardStats.weeklyRevenue.map((item) => {
                const maxAmt = 25000
                const pct = (item.amount / maxAmt) * 100
                return (
                  <div key={item.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[9px] font-black text-primary">₹{Math.round(item.amount / 1000)}k</span>
                    <div 
                      className="w-full rounded-t-lg bg-primary shadow-[0_0_12px_rgba(255,229,0,0.2)] transition-all hover:bg-primary/90" 
                      style={{ height: `${pct}%` }} 
                    />
                    <span className="text-[9px] font-bold text-muted-foreground tracking-wider">{item.date}</span>
                  </div>
                )
              })}
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold text-muted-foreground">
              <span>Platform volume indicators</span>
              <span className="text-primary font-black uppercase">🔒 Escrow safety protocols active</span>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Cinema hall distribution stats */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Theatre Resale share</h3>
          
          <div className="rounded-2xl border border-border bg-card/20 p-5 space-y-4">
            <div className="space-y-3">
              {dashboardStats.categoryDistribution.map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-foreground">{item.name}</span>
                    <span className="text-primary font-black">{item.value}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden border border-border/40">
                    <div className="h-full bg-primary" style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3.5 text-center">
              <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider block">
                Chennai / Bengaluru active grids
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}
