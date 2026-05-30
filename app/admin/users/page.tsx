"use client"

import React, { useState } from "react"
import { useAuthStore } from "../../../lib/store/authStore"
import { useListingStore } from "../../../lib/store/listingStore"
import { MOCK_USERS } from "../../../lib/mock/data"
import { formatDate } from "../../../lib/utils"
import { 
  Users, 
  ShieldCheck, 
  UserMinus, 
  UserPlus, 
  Star,
  MapPin,
  Lock,
  ArrowRight
} from "lucide-react"

export default function UserManagementPage() {
  const { freezeUser } = useListingStore()

  // Local state representing frozen accounts in demo
  const [frozenList, setFrozenList] = useState<string[]>(["u-fraud-1"])

  const usersList = Object.values(MOCK_USERS)

  const handleToggleFreeze = (userId: string, name: string) => {
    const isFrozen = frozenList.includes(userId)
    if (isFrozen) {
      setFrozenList(frozenList.filter((id) => id !== userId))
      freezeUser(userId, false)
      alert(`Account for ${name} has been un-suspended successfully.`)
    } else {
      setFrozenList([...frozenList, userId])
      freezeUser(userId, true)
      alert(`Account for ${name} has been frozen. Active listings and escrow transfers are suspended.`)
    }
  }

  const handleTrustOverride = (name: string) => {
    alert(`Custom Admin Action: Trust score rating reset for ${name} to 100%.`)
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="border-b border-border/60 pb-4">
        <span className="text-[10px] font-black uppercase text-accent tracking-wider font-sans">Admin Console</span>
        <h1 className="text-xl font-black uppercase tracking-tight text-foreground">User Directory & Status Control</h1>
      </div>

      {/* Directory Table */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Registered Member Profiles</h3>

        <div className="rounded-2xl border border-border bg-card/25 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-[9px] font-black uppercase text-muted-foreground tracking-wider">
                  <th className="p-3">User Profile</th>
                  <th className="p-3">Phone Specs</th>
                  <th className="p-3">System Role</th>
                  <th className="p-3">Trust Score</th>
                  <th className="p-3">Joined Date</th>
                  <th className="p-3">Verification</th>
                  <th className="p-3">Account Status</th>
                  <th className="p-3 text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {usersList.map((userProfile) => {
                  const isFrozen = frozenList.includes(userProfile.id)
                  
                  return (
                    <tr key={userProfile.id} className="hover:bg-secondary/20 font-semibold">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-secondary overflow-hidden border border-border shrink-0">
                            <img src={userProfile.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150"} alt={userProfile.name} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <span className="text-foreground block">{userProfile.name}</span>
                            <span className="text-[9px] text-muted-foreground">{userProfile.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-[10px] text-muted-foreground">{userProfile.phone}</td>
                      <td className="p-3">
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                          userProfile.role === "admin" 
                            ? "bg-accent/10 border-accent/20 text-accent" 
                            : "bg-secondary border-border text-muted-foreground"
                        }`}>
                          {userProfile.role}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-foreground">
                        <span className="text-primary font-black">{userProfile.trustScore}%</span> Score
                      </td>
                      <td className="p-3 text-muted-foreground text-[10px]">{formatDate(userProfile.joinedDate)}</td>
                      <td className="p-3">
                        {userProfile.verified ? (
                          <span className="text-[9px] font-black text-primary uppercase flex items-center gap-0.5">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verified
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold text-muted-foreground uppercase">Un-Verified</span>
                        )}
                      </td>
                      <td className="p-3">
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                          isFrozen 
                            ? "bg-accent/15 border-accent/20 text-accent" 
                            : "bg-primary/10 border-primary/20 text-primary"
                        }`}>
                          {isFrozen ? "FROZEN" : "ACTIVE"}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => handleTrustOverride(userProfile.name)}
                          className="inline-flex h-7 items-center justify-center rounded-lg bg-secondary/80 border border-border hover:border-primary/45 text-foreground font-black text-[9px] uppercase px-2.5 transition-colors"
                        >
                          <Star className="h-3 w-3 text-primary mr-1" />
                          Reset Trust
                        </button>
                        <button
                          onClick={() => handleToggleFreeze(userProfile.id, userProfile.name)}
                          className={`inline-flex h-7 items-center justify-center rounded-lg font-black text-[9px] uppercase px-2.5 transition-colors border ${
                            isFrozen 
                              ? "bg-primary/10 border-primary/20 text-primary hover:bg-primary hover:text-primary-foreground" 
                              : "bg-accent/10 border-accent/20 text-accent hover:bg-accent hover:text-white"
                          }`}
                        >
                          {isFrozen ? (
                            <>
                              <UserPlus className="h-3 w-3 mr-1" />
                              Un-freeze
                            </>
                          ) : (
                            <>
                              <UserMinus className="h-3 w-3 mr-1" />
                              Freeze
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  )
}
