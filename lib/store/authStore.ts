import { create } from "zustand"
import { User, Notification, UserRole } from "../../types"
import { auth, db } from "../firebase/config"
import { onAuthStateChanged, signOut } from "firebase/auth"
import { doc, getDoc } from "firebase/firestore"

interface AuthState {
  user: User | null;
  authLoading: boolean;      // true while Firebase resolves the session
  otpSent: boolean;
  phoneNumber: string;
  otpCode: string;
  notifications: Notification[];

  // Actions
  sendOTP: (phone: string) => Promise<boolean>;
  verifyOTP: (code: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  deductWalletBalance: (amount: number) => void;
  addWalletBalance: (amount: number) => void;
  addEscrowBalance: (amount: number) => void;
  releaseEscrowBalance: (amount: number) => void;
  addNotification: (title: string, message: string, type: Notification["type"]) => void;
  markNotificationsAsRead: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  // ── Start with NO user — Firebase will resolve the real session ──
  user: null,
  authLoading: true,   // spinner until Firebase confirms state
  otpSent: false,
  phoneNumber: "",
  otpCode: "",
  notifications: [],

  sendOTP: async (phone: string) => {
    await new Promise((resolve) => setTimeout(resolve, 800))
    set({ otpSent: true, phoneNumber: phone })
    return true
  },

  verifyOTP: async (code: string) => {
    await new Promise((resolve) => setTimeout(resolve, 800))
    // Mock OTP flow — sets a demo user
    set({
      user: {
        id: `u-otp-${Date.now()}`,
        phone: get().phoneNumber,
        name: "BlackTicket User",
        email: "",
        avatar: "/profile.png",
        role: "buyer",
        trustScore: 100,
        ratingCount: 0,
        verified: true,
        joinedDate: new Date().toISOString().split("T")[0],
        walletBalance: 0,
        escrowBalance: 0,
        status: "active",
      },
      otpSent: false,
      phoneNumber: "",
      otpCode: "",
    })
    return true
  },

  logout: async () => {
    try {
      if (auth) await signOut(auth)
    } catch (e) {
      console.error("[Logout] Firebase sign-out error:", e)
    }
    set({ user: null, otpSent: false, notifications: [] })
  },

  switchRole: (role: UserRole) => {
    set((state) => {
      if (!state.user) return state
      return { user: { ...state.user, role } }
    })
  },

  deductWalletBalance: (amount: number) => {
    set((state) => {
      if (!state.user) return state
      return { user: { ...state.user, walletBalance: Math.max(0, state.user.walletBalance - amount) } }
    })
  },

  addWalletBalance: (amount: number) => {
    set((state) => {
      if (!state.user) return state
      return { user: { ...state.user, walletBalance: state.user.walletBalance + amount } }
    })
  },

  addEscrowBalance: (amount: number) => {
    set((state) => {
      if (!state.user) return state
      return { user: { ...state.user, escrowBalance: state.user.escrowBalance + amount } }
    })
  },

  releaseEscrowBalance: (amount: number) => {
    set((state) => {
      if (!state.user) return state
      return {
        user: {
          ...state.user,
          escrowBalance: Math.max(0, state.user.escrowBalance - amount),
          walletBalance: state.user.walletBalance + amount,
        },
      }
    })
  },

  addNotification: (title, message, type) => {
    set((state) => ({
      notifications: [
        {
          id: `n-${Date.now()}`,
          userId: state.user?.id || "anonymous",
          title,
          message,
          type,
          read: false,
          timestamp: new Date().toISOString(),
        },
        ...state.notifications,
      ],
    }))
  },

  markNotificationsAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }))
  },
}))

// ── Bootstrap Firebase auth listener (client-side only) ─────
if (typeof window !== "undefined" && auth) {
  onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser && db) {
      // User is signed in — load profile from Firestore
      try {
        const snap = await getDoc(doc(db, "users", firebaseUser.uid))
        if (snap.exists()) {
          const data = snap.data()
          useAuthStore.setState({
            user: {
              id: firebaseUser.uid,
              phone: data.mobile || "",
              name: data.name || firebaseUser.displayName || "User",
              email: data.email || firebaseUser.email || "",
              avatar: data.avatar || firebaseUser.photoURL || "/profile.png",
              role: data.role || "buyer",
              trustScore: data.trustScore ?? 100,
              ratingCount: 0,
              verified: true,
              joinedDate:
                data.createdAt?.toDate?.()?.toISOString?.()?.split("T")[0] ??
                new Date().toISOString().split("T")[0],
              walletBalance: data.walletBalance ?? 0,
              escrowBalance: data.escrowBalance ?? 0,
              status: data.status || "active",
            },
            authLoading: false,
          })
        } else {
          // Firebase user exists but no Firestore profile yet
          // (happens if Google onboarding wasn't completed)
          useAuthStore.setState({ user: null, authLoading: false })
        }
      } catch (e) {
        console.error("[AuthStore] Firestore load error:", e)
        useAuthStore.setState({ user: null, authLoading: false })
      }
    } else {
      // Not signed in
      useAuthStore.setState({ user: null, authLoading: false })
    }
  })
}
