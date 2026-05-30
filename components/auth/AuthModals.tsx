"use client"

import React, { useState } from "react"
import { useAuthStore } from "../../lib/store/authStore"
import { useListingStore } from "../../lib/store/listingStore"
import { 
  X, 
  Phone, 
  Lock, 
  User, 
  Mail, 
  MapPin, 
  Eye, 
  EyeOff, 
  Loader2, 
  CheckCircle,
  ShieldCheck,
  Sparkles
} from "lucide-react"

interface AuthModalsProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "signin" | "signup";
}

export default function AuthModals({ isOpen, onClose, initialTab = "signin" }: AuthModalsProps) {
  const [tab, setTab] = useState<"signin" | "signup">(initialTab)
  const { sendOTP, verifyOTP, addNotification } = useAuthStore()

  // Sign In States
  const [phone, setPhone] = useState("")
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState("")
  const [isSubmitLoading, setIsSubmitLoading] = useState(false)
  const [otpError, setOtpError] = useState("")

  // Sign Up States
  const [signUpName, setSignUpName] = useState("")
  const [signUpPhone, setSignUpPhone] = useState("")
  const [signUpEmail, setSignUpEmail] = useState("")
  const [signUpCity, setSignUpCity] = useState("Bengaluru")
  const [signUpPassword, setSignUpPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [signUpSuccess, setSignUpSuccess] = useState(false)

  // Direct Google Sign-In: bypass forms, alert boxes, and OTP instantly
  const handleGoogleSignIn = () => {
    setIsSubmitLoading(true)
    
    // Set logged in session inside authStore instantly using our profile picture
    useAuthStore.setState({
      user: {
        id: `u-google-${Date.now()}`,
        phone: "+91 99999 88888",
        name: "Google User",
        email: "google.user@gmail.com",
        avatar: "/profile.png", // Company logo as default profile picture
        role: "buyer",
        trustScore: 100,
        ratingCount: 0,
        verified: true,
        joinedDate: new Date().toISOString().split("T")[0],
        walletBalance: 1250,
        escrowBalance: 0,
        status: "active"
      }
    })

    addNotification(
      "Google Sign-In Successful",
      "Welcome to BlackTicket, Google User! Explore Chennai & Bengaluru resales.",
      "success"
    )

    setIsSubmitLoading(false)
    onClose() // Close the modal instantly
  }

  if (!isOpen) return null

  // Sign In - Request OTP
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.trim().length < 10) return
    
    setIsSubmitLoading(true)
    setOtpError("")
    
    // Simulate API OTP send
    await sendOTP(phone)
    setOtpSent(true)
    setIsSubmitLoading(false)
    
    addNotification(
      "OTP Code Sent",
      `Mock OTP code 123456 sent successfully to ${phone}.`,
      "info"
    )
  }

  // Sign In - Verify OTP
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otpCode.length !== 6) return
    
    setIsSubmitLoading(true)
    setOtpError("")

    // Verify mock OTP 123456
    if (otpCode === "123456") {
      await verifyOTP(otpCode)
      setIsSubmitLoading(false)
      addNotification(
        "Welcome Back!",
        "Successfully logged into your BlackTicket session.",
        "success"
      )
      onClose()
    } else {
      setTimeout(() => {
        setOtpError("Invalid OTP. Try again using code: 123456")
        setIsSubmitLoading(false)
      }, 500)
    }
  }

  // Sign Up - Submit Form
  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!signUpName || !signUpPhone || !signUpPassword) return

    setIsSubmitLoading(true)

    setTimeout(() => {
      setIsSubmitLoading(false)
      setSignUpSuccess(true)

      // Set logged in session inside authStore
      useAuthStore.setState((state) => ({
        user: {
          id: `u-${Date.now()}`,
          phone: signUpPhone,
          name: signUpName,
          email: signUpEmail,
          avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150",
          role: "buyer",
          trustScore: 100,
          ratingCount: 0,
          verified: true,
          joinedDate: new Date().toISOString().split("T")[0],
          walletBalance: 0,
          escrowBalance: 0,
          status: "active"
        }
      }))

      addNotification(
        "Account Created",
        `Welcome to BlackTicket, ${signUpName}! Explore Chennai & Bengaluru resales.`,
        "success"
      )

      setTimeout(() => {
        setSignUpSuccess(false)
        onClose()
      }, 1500)
    }, 1500)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Modal Card wrapper */}
      <div className="relative w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-6 overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient from-primary/5 to-transparent pointer-events-none" />
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4.5 right-4.5 flex h-8 w-8 items-center justify-center rounded-xl bg-secondary/50 border border-border hover:bg-secondary text-foreground transition-colors z-20"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Brand header */}
        <div className="text-center space-y-1.5 pt-2 z-10 relative">
          <span className="text-[9px] font-black uppercase text-primary tracking-wider flex items-center justify-center gap-1.5">
            <Sparkles className="h-3 w-3" />
            CINEMATIC GATEWAY
          </span>
          <h2 className="text-xl font-black tracking-tighter uppercase text-foreground">
            BLACK<span className="text-primary text-glow">TICKET</span>
          </h2>
        </div>

        {/* Tab switch buttons (Only show if not OTP pending or Sign-up success) */}
        {!otpSent && !signUpSuccess && (
          <div className="flex rounded-xl bg-secondary/40 p-1 border border-border/80 z-10 relative">
            <button
              onClick={() => setTab("signin")}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
                tab === "signin" 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/10" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setTab("signup")}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
                tab === "signup" 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/10" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {/* SIGN IN FORM VIEW */}
        {tab === "signin" && !signUpSuccess && (
          <div className="space-y-4 z-10 relative">
            {!otpSent ? (
              /* Step 1: Input Mobile Number */
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-extrabold text-foreground">Welcome back</h3>
                  <p className="text-[10px] text-muted-foreground">Sign in with your mobile number to purchase/resell tickets.</p>
                </div>

                <div className="relative">
                  <Phone className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="h-11 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitLoading || phone.trim().length < 10}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/10 transition-transform active:scale-95 disabled:opacity-50"
                >
                  {isSubmitLoading ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin text-primary-foreground" />
                      Sending SMS...
                    </>
                  ) : (
                    "Send Verification OTP"
                  )}
                </button>

                <div className="relative flex items-center justify-center my-3">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/50"></div>
                  </div>
                  <span className="relative bg-card px-2.5 text-[9px] font-black uppercase text-muted-foreground tracking-widest">
                    OR
                  </span>
                </div>

                {/* Direct Google Sign-In in Sign-In tab */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-secondary border border-border text-foreground hover:bg-secondary/85 font-black text-[10px] uppercase tracking-wider transition-colors"
                >
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                    <g transform="matrix(1, 0, 0, 1, 0, 0)">
                      <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1l3.12,2.42c1.83,-1.69 2.88,-4.18 2.88,-7.08C21.35,11.75 21.28,11.4 21.35,11.1z" fill="#4285F4" />
                      <path d="M12,20.62c2.43,0 4.47,-0.81 5.96,-2.2l-3.12,-2.42c-0.86,0.58 -1.97,0.92 -2.84,0.92 -2.19,0 -4.04,-1.48 -4.7,-3.48H4.07v2.53C5.55,16.29 8.52,20.62 12,20.62z" fill="#34A853" />
                      <path d="M7.3,13.44c-0.17,-0.5 -0.27,-1.04 -0.27,-1.59s0.1,-1.09 0.27,-1.59V7.72H4.07C3.5,8.86 3.18,10.14 3.18,11.5s0.32,2.64 0.89,3.78L7.3,13.44z" fill="#FBBC05" />
                      <path d="M12,6.38c1.32,0 2.51,0.45 3.44,1.35l2.58,-2.58C16.46,3.68 14.42,3 12,3 8.52,3 5.55,7.33 4.07,9.91L7.3,12.44C7.96,10.44 9.81,8.96 12,8.96c0,0 0,0 0,0" fill="#EA4335" />
                    </g>
                  </svg>
                  Continue with Google
                </button>

                <div className="rounded-lg bg-secondary/30 p-2.5 text-center text-[10px] font-bold text-primary border border-primary/20">
                  ⚡ Demo Shortcut: Enter any 10-digit phone number.
                </div>
              </form>
            ) : (
              /* Step 2: Verification */
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-extrabold text-foreground">Verify OTP</h3>
                  <p className="text-[10px] text-muted-foreground">We sent a mock SMS verification to <span className="text-primary font-bold">{phone}</span></p>
                </div>

                <div className="relative">
                  <Lock className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter Code (123456)"
                    className="h-11 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none tracking-widest text-center focus:border-primary/50"
                  />
                </div>

                {otpError && (
                  <p className="text-[10px] font-bold text-accent text-center bg-accent/10 py-1.5 px-2 rounded border border-accent/20">
                    {otpError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitLoading || otpCode.length !== 6}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/10 transition-transform active:scale-95 disabled:opacity-50"
                >
                  {isSubmitLoading ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin text-primary-foreground" />
                      Authenticating...
                    </>
                  ) : (
                    "Verify OTP Code"
                  )}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-[9px] font-bold text-muted-foreground hover:text-primary transition-colors underline"
                  >
                    Change mobile number
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* SIGN UP FORM VIEW */}
        {tab === "signup" && (
          <div className="space-y-4 z-10 relative">
            {signUpSuccess ? (
              /* Success State */
              <div className="py-8 text-center space-y-3">
                <CheckCircle className="mx-auto h-12 w-12 text-primary animate-bounce bg-primary/10 border border-primary/20 rounded-full p-1" />
                <h3 className="text-sm font-black text-foreground uppercase">Account Activated!</h3>
                <p className="text-xs text-muted-foreground">Welcome to the BlackTicket resale marketplace.</p>
              </div>
            ) : (
              /* Form input */
              <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <h3 className="text-xs font-extrabold text-foreground">Create your resale profile</h3>
                  <p className="text-[10px] text-muted-foreground">Register to buy verified tickets at deep discounts.</p>
                </div>

                {/* Name */}
                <div className="relative">
                  <User className="absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    placeholder="Full Name"
                    className="h-10 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                  />
                </div>

                {/* Phone */}
                <div className="relative">
                  <Phone className="absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="tel"
                    required
                    value={signUpPhone}
                    onChange={(e) => setSignUpPhone(e.target.value)}
                    placeholder="Mobile Number"
                    className="h-10 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                  />
                </div>

                {/* Email */}
                <div className="relative">
                  <Mail className="absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="Email Address (Optional)"
                    className="h-10 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                  />
                </div>

                {/* City */}
                <div className="relative">
                  <MapPin className="absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
                  <select
                    value={signUpCity}
                    onChange={(e) => setSignUpCity(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none cursor-pointer focus:border-primary/50"
                  >
                    <option value="Bengaluru" className="bg-card">Bengaluru</option>
                    <option value="Chennai" className="bg-card">Chennai</option>
                  </select>
                </div>

                {/* Password with Visibility toggler */}
                <div className="relative">
                  <Lock className="absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    placeholder="Secure Password"
                    className="h-10 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-10 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* Submit buttons */}
                <div className="space-y-2 pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitLoading || !signUpName || !signUpPhone || !signUpPassword}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/10 transition-transform active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitLoading ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin text-primary-foreground" />
                        Creating Account...
                      </>
                    ) : (
                      "Create Reseller Account"
                    )}
                  </button>

                  {/* Google OAuth trigger */}
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-secondary border border-border text-foreground hover:bg-secondary/85 font-black text-[10px] uppercase tracking-wider transition-colors"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                      <g transform="matrix(1, 0, 0, 1, 0, 0)">
                        <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1l3.12,2.42c1.83,-1.69 2.88,-4.18 2.88,-7.08C21.35,11.75 21.28,11.4 21.35,11.1z" fill="#4285F4" />
                        <path d="M12,20.62c2.43,0 4.47,-0.81 5.96,-2.2l-3.12,-2.42c-0.86,0.58 -1.97,0.92 -2.84,0.92 -2.19,0 -4.04,-1.48 -4.7,-3.48H4.07v2.53C5.55,16.29 8.52,20.62 12,20.62z" fill="#34A853" />
                        <path d="M7.3,13.44c-0.17,-0.5 -0.27,-1.04 -0.27,-1.59s0.1,-1.09 0.27,-1.59V7.72H4.07C3.5,8.86 3.18,10.14 3.18,11.5s0.32,2.64 0.89,3.78L7.3,13.44z" fill="#FBBC05" />
                        <path d="M12,6.38c1.32,0 2.51,0.45 3.44,1.35l2.58,-2.58C16.46,3.68 14.42,3 12,3 8.52,3 5.55,7.33 4.07,9.91L7.3,12.44C7.96,10.44 9.81,8.96 12,8.96c0,0 0,0 0,0" fill="#EA4335" />
                      </g>
                    </svg>
                    Continue with Google
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
