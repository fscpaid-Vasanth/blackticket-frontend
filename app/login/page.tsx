"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "../../lib/store/authStore"
import { 
  Ticket, 
  Phone, 
  Lock, 
  ArrowRight, 
  Sparkles, 
  Loader2, 
  ShieldCheck 
} from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const { otpSent, sendOTP, verifyOTP } = useAuthStore()

  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.trim() === "") return
    setLoading(true)
    await sendOTP(phone)
    setLoading(false)
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.trim() === "") return
    setLoading(true)
    await verifyOTP(code)
    setLoading(false)
    
    // Redirect to correct dashboard depending on telephone prefix
    const cleanPhone = phone.replace(/\s+/g, "")
    if (cleanPhone.includes("7654321098")) {
      router.push("/admin/dashboard")
    } else if (cleanPhone.includes("8765432109")) {
      router.push("/dashboard")
    } else {
      router.push("/")
    }
  }

  const selectDemoProfile = (phoneNum: string) => {
    setPhone(phoneNum)
  }

  return (
    <div className="py-12 max-w-md mx-auto space-y-6">
      
      {/* Visual branding header */}
      <div className="text-center space-y-2">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_0_20px_rgba(255,229,0,0.3)] mb-2">
          <Ticket className="h-6 w-6 rotate-[-15deg]" />
        </div>
        <h1 className="text-xl sm:text-2xl font-black uppercase text-foreground">
          BLACK<span className="text-primary text-glow">TICKET</span>
        </h1>
        <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
          Last-Minute Resale Platform
        </p>
      </div>

      {/* Main Form container */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xl relative">
        <div className="absolute inset-0 bg-radial-gradient from-primary/5 to-transparent pointer-events-none" />
        
        {!otpSent ? (
          /* Step 1: Input Phone Number */
          <form onSubmit={handleSendOTP} className="space-y-4 z-10 relative">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-foreground">Secure Login via OTP</h3>
              <p className="text-[10px] text-muted-foreground">Enter your 10-digit mobile number to verify</p>
            </div>

            <div className="relative">
              <Phone className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                required
                className="h-11 w-full rounded-xl border border-border bg-secondary/50 pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-primary/50 focus:bg-secondary/85"
              />
            </div>

            <button
              type="submit"
              disabled={loading || phone.trim() === ""}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg disabled:opacity-50 disabled:scale-100 transition-transform active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin text-primary-foreground" />
                  Sending SMS...
                </>
              ) : (
                <>
                  Get OTP Code
                  <ArrowRight className="h-4 w-4 text-primary-foreground" />
                </>
              )}
            </button>

            {/* Showcase Quick Roles helper */}
            <div className="border-t border-border/50 pt-4 space-y-2">
              <span className="text-[10px] font-black uppercase text-muted-foreground tracking-wider block">
                ⭐ Demo Showcase Shortcut Profiles:
              </span>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => selectDemoProfile("+91 98765 43210")}
                  className="flex justify-between items-center px-3 py-2 rounded-lg bg-secondary/40 border border-border hover:border-primary/40 text-[10px] font-bold text-left transition-all"
                >
                  <div>
                    <span className="text-foreground block">Buyer: Ramesh Kumar</span>
                    <span className="text-muted-foreground font-semibold text-[9px]">+91 98765 43210</span>
                  </div>
                  <span className="text-primary font-black uppercase text-[8px] bg-primary/10 px-1.5 py-0.5 rounded">Buyer</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectDemoProfile("+91 87654 32109")}
                  className="flex justify-between items-center px-3 py-2 rounded-lg bg-secondary/40 border border-border hover:border-primary/40 text-[10px] font-bold text-left transition-all"
                >
                  <div>
                    <span className="text-foreground block">Seller: Suresh Raina</span>
                    <span className="text-muted-foreground font-semibold text-[9px]">+91 87654 32109</span>
                  </div>
                  <span className="text-primary font-black uppercase text-[8px] bg-primary/10 px-1.5 py-0.5 rounded">Seller</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectDemoProfile("+91 76543 21098")}
                  className="flex justify-between items-center px-3 py-2 rounded-lg bg-secondary/40 border border-border hover:border-primary/40 text-[10px] font-bold text-left transition-all"
                >
                  <div>
                    <span className="text-foreground block">Admin: Vikram Rathore</span>
                    <span className="text-muted-foreground font-semibold text-[9px]">+91 76543 21098</span>
                  </div>
                  <span className="text-accent font-black uppercase text-[8px] bg-accent/15 px-1.5 py-0.5 rounded">Admin</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* Step 2: Input OTP Verification */
          <form onSubmit={handleVerifyOTP} className="space-y-4 z-10 relative">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-foreground">Verify OTP Code</h3>
              <p className="text-[10px] text-muted-foreground">We sent a 6-digit verification code to <span className="text-primary font-bold">{phone}</span></p>
            </div>

            <div className="relative">
              <Lock className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={code}
                maxLength={6}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                required
                className="h-11 w-full rounded-xl border border-border bg-secondary/50 pl-10 pr-4 text-xs font-bold text-foreground outline-none tracking-widest text-center focus:border-primary/50 focus:bg-secondary/85"
              />
            </div>

            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg disabled:opacity-50 disabled:scale-100 transition-transform active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin text-primary-foreground" />
                  Authenticating...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4.5 w-4.5 text-primary-foreground" />
                  Verify and Login
                </>
              )}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => useAuthStore.setState({ otpSent: false })}
                className="text-[10px] font-bold text-muted-foreground hover:text-primary transition-colors underline"
              >
                Change mobile number
              </button>
            </div>
          </form>
        )}
      </div>

    </div>
  )
}
