"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "../../lib/utils"
import { 
  LayoutDashboard, 
  CheckSquare, 
  Users, 
  ShieldAlert, 
  MessageSquareOff, 
  ArrowLeft,
  Ticket
} from "lucide-react"

export default function Sidebar() {
  const pathname = usePathname()

  const navItems = [
    {
      name: "Overview",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Ticket Verification",
      href: "/admin/tickets",
      icon: CheckSquare,
      badge: "2", // pending listings
    },
    {
      name: "Dispute Center",
      href: "/admin/disputes",
      icon: MessageSquareOff,
      badge: "1", // active disputes
    },
    {
      name: "Fraud Monitoring",
      href: "/admin/fraud",
      icon: ShieldAlert,
      badge: "3", // alerts
    },
    {
      name: "User Directory",
      href: "/admin/users",
      icon: Users,
    },
  ]

  return (
    <aside className="hidden lg:flex w-64 flex-col bg-card/40 border-r border-border min-h-[calc(100vh-4rem)] p-4 space-y-6">
      <div className="flex flex-col space-y-1">
        <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-3">
          Admin Portal
        </span>
        <h2 className="text-xs font-bold text-accent px-3 text-glow-red flex items-center gap-1.5">
          🛡️ Control Panel
        </h2>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all",
                isActive 
                  ? "bg-accent/10 border border-accent/20 text-accent shadow-[0_0_10px_rgba(234,56,56,0.1)]"
                  : "text-muted-foreground border border-transparent hover:bg-secondary/40 hover:text-foreground"
              )}
            >
              <div className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {item.name}
              </div>
              {item.badge && (
                <span className={cn(
                  "text-[9px] font-black px-1.5 py-0.5 rounded-full",
                  isActive ? "bg-accent text-white" : "bg-secondary text-muted-foreground"
                )}>
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border/50 pt-4">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-muted-foreground border border-transparent hover:bg-secondary/40 hover:text-foreground transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Reseller App
        </Link>
      </div>
    </aside>
  )
}
