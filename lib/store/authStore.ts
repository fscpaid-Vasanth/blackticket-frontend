import { create } from "zustand"
import { User, Notification, UserRole } from "../../types"
import { MOCK_USERS } from "../mock/data"

interface AuthState {
  user: User | null;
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

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "n-1",
    userId: "u-buyer-1",
    title: "Escrow Secured",
    message: "Your payment of ₹315 for Jailer is secured in escrow. Showtime is tonight 21:45.",
    type: "success",
    read: false,
    timestamp: new Date().toISOString(),
  },
  {
    id: "n-2",
    userId: "u-buyer-1",
    title: "Dispute Opened",
    message: "Dispute #dsp-88321 is currently under review by BlackTicket Admin.",
    type: "dispute",
    read: false,
    timestamp: new Date(Date.now() - 3600000).toISOString(),
  }
]

export const useAuthStore = create<AuthState>((set) => ({
  // रमेश कुमार (Buyer) as default for easy showcase
  user: MOCK_USERS.buyer,
  otpSent: false,
  phoneNumber: "",
  otpCode: "",
  notifications: INITIAL_NOTIFICATIONS,

  sendOTP: async (phone: string) => {
    // Artificial latency for premium feel
    await new Promise((resolve) => setTimeout(resolve, 800))
    set({ otpSent: true, phoneNumber: phone })
    return true
  },

  verifyOTP: async (code: string) => {
    await new Promise((resolve) => setTimeout(resolve, 800))
    
    // Accept any code for demo, but if it matches 7654321098 it logs in admin, etc.
    let loggedInUser = MOCK_USERS.buyer
    
    const cleanPhone = useAuthStore.getState().phoneNumber.replace(/\s+/g, "")
    if (cleanPhone.includes("7654321098")) {
      loggedInUser = MOCK_USERS.admin
    } else if (cleanPhone.includes("8765432109")) {
      loggedInUser = MOCK_USERS.seller
    } else if (cleanPhone.includes("6543210987")) {
      loggedInUser = MOCK_USERS.fraudster
    }

    set({ user: loggedInUser, otpSent: false, phoneNumber: "", otpCode: "" })
    return true
  },

  logout: () => {
    set({ user: null, otpSent: false })
  },

  switchRole: (role: UserRole) => {
    let selectedUser = MOCK_USERS.buyer
    if (role === "seller") {
      selectedUser = MOCK_USERS.seller
    } else if (role === "admin") {
      selectedUser = MOCK_USERS.admin
    }
    set({ user: selectedUser })
  },

  deductWalletBalance: (amount: number) => {
    set((state) => {
      if (!state.user) return state
      return {
        user: {
          ...state.user,
          walletBalance: Math.max(0, state.user.walletBalance - amount),
        },
      }
    })
  },

  addWalletBalance: (amount: number) => {
    set((state) => {
      if (!state.user) return state
      return {
        user: {
          ...state.user,
          walletBalance: state.user.walletBalance + amount,
        },
      }
    })
  },

  addEscrowBalance: (amount: number) => {
    set((state) => {
      if (!state.user) return state
      return {
        user: {
          ...state.user,
          escrowBalance: state.user.escrowBalance + amount,
        },
      }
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

  addNotification: (title: string, message: string, type: Notification["type"]) => {
    set((state) => {
      const newNotif: Notification = {
        id: `n-${Date.now()}`,
        userId: state.user?.id || "anonymous",
        title,
        message,
        type,
        read: false,
        timestamp: new Date().toISOString(),
      }
      return {
        notifications: [newNotif, ...state.notifications],
      }
    })
  },

  markNotificationsAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }))
  },
}))
