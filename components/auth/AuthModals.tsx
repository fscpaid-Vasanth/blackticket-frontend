"use client"

import React, { useState } from "react"
import { useAuthStore } from "../../lib/store/authStore"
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
  Sparkles,
  Calendar,
} from "lucide-react"
import {
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
} from "firebase/auth"
import { getDoc, doc } from "firebase/firestore"
import { auth, db } from "../../lib/firebase/config"

interface AuthModalsProps {
  isOpen: boolean
  onClose: () => void
  initialTab?: "signin" | "signup"
}

// ── Onboarding step shown to NEW Google users only ──────────
function GoogleOnboardingStep({
  googleUser,
  onComplete,
}: {
  googleUser: { uid: string; name: string; email: string; avatar: string }
  onComplete: () => void
}) {
  const { addNotification } = useAuthStore()

  // Step 1: Profile details | Step 2: OTP verification
  const [step, setStep] = useState<1 | 2>(1)

  // Step 1 fields
  const [name, setName] = useState(googleUser.name)
  const [age, setAge] = useState("")
  const [mobile, setMobile] = useState("")
  const [city, setCity] = useState("Bengaluru")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Step 2 OTP fields
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState("")
  const [otpError, setOtpError] = useState("")

  // ── Step 1: Validate & move to OTP ──────────────────────
  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const cleanMobile = mobile.replace(/\D/g, "")
    if (cleanMobile.length < 10) {
      setError("Please enter a valid 10-digit mobile number.")
      return
    }
    if (!age || parseInt(age) < 13 || parseInt(age) > 100) {
      setError("Please enter a valid age (13–100).")
      return
    }
    if (!name.trim()) {
      setError("Please enter your name.")
      return
    }

    setLoading(true)
    // Simulate sending OTP (replace with real SMS provider when ready)
    await new Promise((r) => setTimeout(r, 800))
    setOtpSent(true)
    setStep(2)
    setLoading(false)

    addNotification(
      "OTP Sent",
      `A verification code has been sent to +91 ${cleanMobile.slice(-10)}. (Demo: use 123456)`,
      "info"
    )
  }

  // ── Step 2: Verify OTP & save to Firestore ───────────────
  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault()
    setOtpError("")

    if (otpCode.length !== 6) {
      setOtpError("Please enter the 6-digit OTP.")
      return
    }
    // Demo OTP — replace with real Firebase Phone Auth when SMS provider ready
    if (otpCode !== "123456") {
      setOtpError("Invalid OTP. For now use demo code: 123456")
      return
    }

    setLoading(true)
    try {
      const { doc, setDoc, serverTimestamp } = await import("firebase/firestore")
      const { db } = await import("../../lib/firebase/config")

      if (!db) throw new Error("Firestore not initialised")

      const userRef = doc(db, "users", googleUser.uid)
      await setDoc(userRef, {
        uid: googleUser.uid,
        name: name.trim(),
        email: googleUser.email,
        avatar: googleUser.avatar,
        mobile: mobile.replace(/\D/g, ""),
        age: parseInt(age),
        city,
        role: "buyer",
        trustScore: 100,
        walletBalance: 0,
        escrowBalance: 0,
        status: "active",
        verified: true,
        createdAt: serverTimestamp(),
      })

      // Update app state
      useAuthStore.setState({
        user: {
          id: googleUser.uid,
          phone: mobile.replace(/\D/g, ""),
          name: name.trim(),
          email: googleUser.email,
          avatar: googleUser.avatar,
          role: "buyer",
          trustScore: 100,
          ratingCount: 0,
          verified: true,
          joinedDate: new Date().toISOString().split("T")[0],
          walletBalance: 0,
          escrowBalance: 0,
          status: "active",
        },
        authLoading: false,
      })

      addNotification(
        "Welcome to BlackTicket! 🎬",
        `Account created for ${name.trim()}. Start buying or selling tickets!`,
        "success"
      )

      onComplete()
    } catch (err: any) {
      console.error("[Onboarding] Save error:", err)
      setOtpError(`Failed to save profile: ${err?.message || "Please try again."}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4 z-10 relative">
      {/* Google account preview */}
      <div className="flex items-center gap-3 rounded-xl bg-secondary/40 border border-border p-3">
        {googleUser.avatar && (
          <img
            src={googleUser.avatar}
            alt={googleUser.name}
            className="h-10 w-10 rounded-full border-2 border-primary/30 shrink-0"
          />
        )}
        <div className="min-w-0">
          <p className="text-xs font-black text-foreground truncate">{googleUser.name}</p>
          <p className="text-[10px] text-muted-foreground truncate">{googleUser.email}</p>
        </div>
        {/* Step indicator */}
        <div className="ml-auto flex items-center gap-1 shrink-0">
          <div className={`h-2 w-2 rounded-full ${step === 1 ? "bg-primary" : "bg-primary/40"}`} />
          <div className={`h-2 w-2 rounded-full ${step === 2 ? "bg-primary" : "bg-border"}`} />
        </div>
      </div>

      {/* ── STEP 1: Profile Details ── */}
      {step === 1 && (
        <form onSubmit={handleStep1} className="space-y-3">
          <div className="space-y-1">
            <h3 className="text-xs font-extrabold text-foreground">Complete your profile</h3>
            <p className="text-[10px] text-muted-foreground">
              Step 1 of 2 — Tell us a bit about yourself
            </p>
          </div>

          {/* Name */}
          <div className="relative">
            <User className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="h-11 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-primary/50"
            />
          </div>

          {/* Age */}
          <div className="relative">
            <Calendar className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="number"
              required
              min={13}
              max={100}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Your Age"
              className="h-11 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-primary/50"
            />
          </div>

          {/* Mobile */}
          <div className="relative">
            <Phone className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="+91 98765 43210"
              className="h-11 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-primary/50"
            />
          </div>

          {/* City */}
          <div className="relative">
            <MapPin className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none cursor-pointer focus:border-primary/50 appearance-none"
            >
              <option value="Bengaluru" className="bg-card">📍 Bengaluru</option>
              <option value="Chennai" className="bg-card">📍 Chennai</option>
            </select>
          </div>

          {error && (
            <p className="text-[10px] font-bold text-red-400 text-center bg-red-400/10 py-2 px-3 rounded-lg border border-red-400/20">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/20 transition-transform active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Sending OTP...</>
            ) : (
              <>Send OTP to verify →</>
            )}
          </button>
        </form>
      )}

      {/* ── STEP 2: OTP Verification ── */}
      {step === 2 && (
        <form onSubmit={handleStep2} className="space-y-3">
          <div className="space-y-1">
            <h3 className="text-xs font-extrabold text-foreground">Verify your mobile</h3>
            <p className="text-[10px] text-muted-foreground">
              Step 2 of 2 — Enter the OTP sent to{" "}
              <span className="text-primary font-bold">+91 {mobile.replace(/\D/g, "").slice(-10)}</span>
            </p>
          </div>

          <div className="relative">
            <Lock className="absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              required
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="6-digit OTP (demo: 123456)"
              className="h-11 w-full rounded-xl border border-border bg-secondary/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none tracking-[0.4em] text-center focus:border-primary/50"
              autoFocus
            />
          </div>

          {otpError && (
            <p className="text-[10px] font-bold text-red-400 text-center bg-red-400/10 py-2 px-3 rounded-lg border border-red-400/20">
              {otpError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || otpCode.length !== 6}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/20 transition-transform active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Creating Account...</>
            ) : (
              "Verify & Complete Sign Up ✓"
            )}
          </button>

          <button
            type="button"
            onClick={() => { setStep(1); setOtpCode(""); setOtpError("") }}
            className="w-full text-[10px] font-bold text-muted-foreground hover:text-primary transition-colors text-center underline"
          >
            ← Change details
          </button>
        </form>
      )}
    </div>
  )
}

// ── Main Auth Modal ──────────────────────────────────────────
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

  // Google Onboarding states
  const [googleNewUser, setGoogleNewUser] = useState<{
    uid: string
    name: string
    email: string
    avatar: string
  } | null>(null)

  // ── Real Firebase Google Sign-In ─────────────────────────
  const handleGoogleSignIn = async () => {
    if (!auth) return
    setIsSubmitLoading(true)

    try {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: "select_account" })
      const result = await signInWithPopup(auth, provider)
      const firebaseUser = result.user
      const additionalInfo = getAdditionalUserInfo(result)

      const uid = firebaseUser.uid
      const name = firebaseUser.displayName || "BlackTicket User"
      const email = firebaseUser.email || ""
      const avatar = firebaseUser.photoURL || "/profile.png"

      const isNewUser = additionalInfo?.isNewUser

      if (isNewUser) {
        // ── NEW USER → show onboarding to collect mobile + city
        setGoogleNewUser({ uid, name, email, avatar })
      } else {
        // ── RETURNING USER → load profile from Firestore
        const userRef = doc(db!, "users", uid)
        const snap = await getDoc(userRef)

        if (snap.exists()) {
          const data = snap.data()
          useAuthStore.setState({
            user: {
              id: uid,
              phone: data.mobile || "",
              name: data.name || name,
              email: data.email || email,
              avatar: data.avatar || avatar,
              role: data.role || "buyer",
              trustScore: data.trustScore ?? 100,
              ratingCount: 0,
              verified: true,
              joinedDate: data.createdAt?.toDate?.()?.toISOString?.()?.split("T")[0] ?? new Date().toISOString().split("T")[0],
              walletBalance: data.walletBalance ?? 0,
              escrowBalance: data.escrowBalance ?? 0,
              status: data.status || "active",
            },
          })
        } else {
          // Firestore doc missing for returning user — treat as new
          setGoogleNewUser({ uid, name, email, avatar })
          setIsSubmitLoading(false)
          return
        }

        addNotification(
          "Welcome Back!",
          `Signed in as ${name}. Great to have you back!`,
          "success"
        )
        onClose()
      }
    } catch (err: any) {
      // User closed popup — ignore
      if (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request") {
        console.info("[Google Auth] Popup closed by user.")
      } else {
        console.error("[Google Auth] Error:", err)
        addNotification(
          "Sign-In Failed",
          "Google sign-in failed. Please try again.",
          "alert"
        )
      }
    } finally {
      setIsSubmitLoading(false)
    }
  }

  if (!isOpen) return null

  // Sign In - Request OTP
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.trim().length < 10) return

    setIsSubmitLoading(true)
    setOtpError("")

    await sendOTP(phone)
    setOtpSent(true)
    setIsSubmitLoading(false)

    addNotification(
      "OTP Code Sent",
      `Mock OTP code 123456 sent to ${phone}.`,
      "info"
    )
  }

  // Sign In - Verify OTP
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otpCode.length !== 6) return

    setIsSubmitLoading(true)
    setOtpError("")

    if (otpCode === "123456") {
      await verifyOTP(otpCode)
      setIsSubmitLoading(false)
      addNotification("Welcome Back!", "Successfully logged into BlackTicket.", "success")
      onClose()
    } else {
      setTimeout(() => {
        setOtpError("Invalid OTP. Try demo code: 123456")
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

      useAuthStore.setState({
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
          status: "active",
        },
      })

      addNotification(
        "Account Created",
        `Welcome to BlackTicket, ${signUpName}!`,
        "success"
      )

      setTimeout(() => {
        setSignUpSuccess(false)
        onClose()
      }, 1500)
    }, 1500)
  }

  // Google button (shared between sign-in and sign-up tabs)
  const GoogleButton = ({ height = "h-11" }: { height?: string }) => (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={isSubmitLoading}
      className={`flex ${height} w-full items-center justify-center gap-2 rounded-xl bg-secondary border border-border text-foreground hover:bg-secondary/85 font-black text-[10px] uppercase tracking-wider transition-colors disabled:opacity-50`}
    >
      {isSubmitLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <g transform="matrix(1, 0, 0, 1, 0, 0)">
            <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1l3.12,2.42c1.83,-1.69 2.88,-4.18 2.88,-7.08C21.35,11.75 21.28,11.4 21.35,11.1z" fill="#4285F4" />
            <path d="M12,20.62c2.43,0 4.47,-0.81 5.96,-2.2l-3.12,-2.42c-0.86,0.58 -1.97,0.92 -2.84,0.92 -2.19,0 -4.04,-1.48 -4.7,-3.48H4.07v2.53C5.55,16.29 8.52,20.62 12,20.62z" fill="#34A853" />
            <path d="M7.3,13.44c-0.17,-0.5 -0.27,-1.04 -0.27,-1.59s0.1,-1.09 0.27,-1.59V7.72H4.07C3.5,8.86 3.18,10.14 3.18,11.5s0.32,2.64 0.89,3.78L7.3,13.44z" fill="#FBBC05" />
            <path d="M12,6.38c1.32,0 2.51,0.45 3.44,1.35l2.58,-2.58C16.46,3.68 14.42,3 12,3 8.52,3 5.55,7.33 4.07,9.91L7.3,12.44C7.96,10.44 9.81,8.96 12,8.96c0,0 0,0 0,0" fill="#EA4335" />
          </g>
        </svg>
      )}
      {isSubmitLoading ? "Connecting Google..." : "Continue with Google"}
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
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

        {/* ── GOOGLE ONBOARDING (new users only) ── */}
        {googleNewUser ? (
          <div className="space-y-4 z-10 relative">
            <GoogleOnboardingStep
              googleUser={googleNewUser}
              onComplete={() => {
                setGoogleNewUser(null)
                onClose()
              }}
            />
          </div>
        ) : (
          <>
            {/* Tab switch */}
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

            {/* SIGN IN */}
            {tab === "signin" && !signUpSuccess && (
              <div className="space-y-4 z-10 relative">
                {!otpSent ? (
                  <form onSubmit={handleSendOTP} className="space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-xs font-extrabold text-foreground">Welcome back</h3>
                      <p className="text-[10px] text-muted-foreground">
                        Sign in with your mobile number to purchase/resell tickets.
                      </p>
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
                          <Loader2 className="h-4 w-4 animate-spin" />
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

                    <GoogleButton />

                    <div className="rounded-lg bg-secondary/30 p-2.5 text-center text-[10px] font-bold text-primary border border-primary/20">
                      ⚡ Demo OTP: Enter any 10-digit number, code is 123456
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOTP} className="space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-xs font-extrabold text-foreground">Verify OTP</h3>
                      <p className="text-[10px] text-muted-foreground">
                        We sent a code to <span className="text-primary font-bold">{phone}</span>
                      </p>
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
                      <p className="text-[10px] font-bold text-red-400 text-center bg-red-400/10 py-1.5 px-2 rounded border border-red-400/20">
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
                          <Loader2 className="h-4 w-4 animate-spin" />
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

            {/* SIGN UP */}
            {tab === "signup" && (
              <div className="space-y-4 z-10 relative">
                {signUpSuccess ? (
                  <div className="py-8 text-center space-y-3">
                    <CheckCircle className="mx-auto h-12 w-12 text-primary animate-bounce bg-primary/10 border border-primary/20 rounded-full p-1" />
                    <h3 className="text-sm font-black text-foreground uppercase">Account Activated!</h3>
                    <p className="text-xs text-muted-foreground">Welcome to the BlackTicket resale marketplace.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                    <div className="space-y-1">
                      <h3 className="text-xs font-extrabold text-foreground">Create your resale profile</h3>
                      <p className="text-[10px] text-muted-foreground">
                        Register to buy verified tickets at deep discounts.
                      </p>
                    </div>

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

                    <div className="space-y-2 pt-1">
                      <button
                        type="submit"
                        disabled={isSubmitLoading || !signUpName || !signUpPhone || !signUpPassword}
                        className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/10 transition-transform active:scale-95 disabled:opacity-50"
                      >
                        {isSubmitLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Creating Account...
                          </>
                        ) : (
                          "Create Reseller Account"
                        )}
                      </button>

                      <GoogleButton height="h-10" />
                    </div>
                  </form>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
