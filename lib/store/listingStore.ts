import { create } from "zustand"
import { Listing, Order, Transaction, Dispute, FraudLog, DashboardStats, ListingStatus, DisputeStatus, OrderStatus } from "../../types"
import { MOCK_LISTINGS, MOCK_ORDERS, MOCK_TRANSACTIONS, MOCK_DISPUTES, MOCK_FRAUD_LOGS, MOCK_DASHBOARD_STATS } from "../mock/data"

interface ListingState {
  city: "Bengaluru" | "Chennai";
  listings: Listing[];
  orders: Order[];
  transactions: Transaction[];
  disputes: Dispute[];
  fraudLogs: FraudLog[];
  dashboardStats: DashboardStats;
  
  // Search & Filter State
  searchQuery: string;
  selectedMovieId: string;
  selectedTheatreId: string;
  selectedTimeRange: string; // "any" | "afternoon" | "evening" | "night"
  selectedPriceMax: number;
  sortBy: "latest" | "discount" | "showtime" | "price";

  // Actions
  setCity: (city: "Bengaluru" | "Chennai") => void;
  setSearchQuery: (query: string) => void;
  setMovieId: (movieId: string) => void;
  setTheatreId: (theatreId: string) => void;
  setTimeRange: (range: string) => void;
  setPriceMax: (price: number) => void;
  setSortBy: (sort: ListingState["sortBy"]) => void;
  resetFilters: () => void;

  // Transactional Actions
  createListing: (listingData: Omit<Listing, "id" | "sellerId" | "sellerName" | "sellerTrustScore" | "status" | "createdAt" | "discountPercentage">) => Promise<Listing>;
  purchaseListing: (listingId: string, buyerId: string, buyerName: string, buyerPhone: string) => Promise<Order>;
  confirmTicketSuccess: (orderId: string) => void;
  reportIssue: (orderId: string, category: Dispute["issueCategory"], description: string, evidenceUrl?: string) => void;

  // Admin Actions
  verifyListing: (listingId: string, status: "active" | "rejected", reason?: string) => void;
  resolveDispute: (disputeId: string, resolution: "refund_buyer" | "release_seller") => void;
  freezeUser: (userId: string, isFrozen: boolean) => void;
}

export const useListingStore = create<ListingState>((set, get) => ({
  city: "Bengaluru",
  listings: MOCK_LISTINGS,
  orders: MOCK_ORDERS,
  transactions: MOCK_TRANSACTIONS,
  disputes: MOCK_DISPUTES,
  fraudLogs: MOCK_FRAUD_LOGS,
  dashboardStats: MOCK_DASHBOARD_STATS,

  // Search & Filter Defaults
  searchQuery: "",
  selectedMovieId: "all",
  selectedTheatreId: "all",
  selectedTimeRange: "any",
  selectedPriceMax: 1500,
  sortBy: "latest",

  setCity: (city) => set({ city }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setMovieId: (selectedMovieId) => set({ selectedMovieId }),
  setTheatreId: (selectedTheatreId) => set({ selectedTheatreId }),
  setTimeRange: (selectedTimeRange) => set({ selectedTimeRange }),
  setPriceMax: (selectedPriceMax) => set({ selectedPriceMax }),
  setSortBy: (sortBy) => set({ sortBy }),
  resetFilters: () => set({
    searchQuery: "",
    selectedMovieId: "all",
    selectedTheatreId: "all",
    selectedTimeRange: "any",
    selectedPriceMax: 1500,
    sortBy: "latest"
  }),

  createListing: async (listingData) => {
    await new Promise((resolve) => setTimeout(resolve, 1000)) // simulated lag
    
    const discount = Math.round(
      ((listingData.originalPrice - listingData.sellingPrice) / listingData.originalPrice) * 100
    )

    const newListing: Listing = {
      ...listingData,
      id: `lst-${Date.now()}`,
      sellerId: "u-seller-1", // mock seller
      sellerName: "Suresh Raina",
      sellerTrustScore: 95,
      discountPercentage: discount,
      status: "pending", // Always goes to pending review
      createdAt: new Date().toISOString(),
    }

    set((state) => ({
      listings: [newListing, ...state.listings],
    }))

    return newListing
  },

  purchaseListing: async (listingId, buyerId, buyerName, buyerPhone) => {
    await new Promise((resolve) => setTimeout(resolve, 1200)) // simulated Razorpay/Escrow payment
    
    const listing = get().listings.find((l) => l.id === listingId)
    if (!listing) throw new Error("Listing not found")

    // 1. Mark listing as Sold
    set((state) => ({
      listings: state.listings.map((l) =>
        l.id === listingId ? { ...l, status: "sold" } : l
      ),
    }))

    // 2. Create Order
    const txnId = `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`
    const newOrder: Order = {
      id: `ord-${Math.floor(10000 + Math.random() * 90000)}`,
      listingId,
      movieName: listing.movieName,
      moviePoster: listing.moviePoster,
      theatreName: listing.theatreName,
      city: listing.city,
      showtime: listing.showtime,
      date: listing.date,
      seats: listing.seats,
      originalPrice: listing.originalPrice,
      sellingPrice: listing.sellingPrice,
      fee: Math.round(listing.sellingPrice * 0.05 + 10), // 5% fee + GST
      buyerId,
      buyerName,
      buyerPhone,
      sellerId: listing.sellerId,
      sellerName: listing.sellerName,
      status: "pending", // pending showtime confirmation / auto-payout
      ticketUrl: "/unlocked-ticket-sample.png", // securely unlocked URL mockup
      watermarkText: `Purchased by ${buyerName} | ${txnId} | ${new Date().toLocaleString("en-IN")}`,
      transactionId: txnId,
      timestamp: new Date().toISOString(),
      downloadsCount: 0,
      opensCount: 0,
    }

    // 3. Add order and transactions
    const buyerTxn: Transaction = {
      id: `txn-${Date.now()}`,
      orderId: newOrder.id,
      userId: buyerId,
      amount: newOrder.sellingPrice + newOrder.fee,
      type: "debit",
      status: "completed",
      description: `Purchased ticket for ${newOrder.movieName}`,
      timestamp: new Date().toISOString(),
    }

    const sellerEscrowTxn: Transaction = {
      id: `txn-${Date.now() + 1}`,
      orderId: newOrder.id,
      userId: listing.sellerId,
      amount: newOrder.sellingPrice,
      type: "escrow_hold",
      status: "pending",
      description: `Escrow hold for ${newOrder.movieName} resale`,
      timestamp: new Date().toISOString(),
    }

    set((state) => ({
      orders: [newOrder, ...state.orders],
      transactions: [buyerTxn, sellerEscrowTxn, ...state.transactions],
    }))

    return newOrder
  },

  confirmTicketSuccess: (orderId) => {
    // Release escrow instantly
    const order = get().orders.find((o) => o.id === orderId)
    if (!order) return

    set((state) => {
      // Release status
      const updatedOrders = state.orders.map((o) =>
        o.id === orderId ? { ...o, status: "completed" as const } : o
      )
      
      const payoutTxn: Transaction = {
        id: `txn-${Date.now()}`,
        orderId,
        userId: order.sellerId,
        amount: order.sellingPrice,
        type: "escrow_release",
        status: "completed",
        description: `Escrow released for ${order.movieName}`,
        timestamp: new Date().toISOString(),
      }

      return {
        orders: updatedOrders,
        transactions: [payoutTxn, ...state.transactions],
      }
    })
  },

  reportIssue: (orderId, category, description, evidenceUrl) => {
    const order = get().orders.find((o) => o.id === orderId)
    if (!order) return

    // 1. Put order in disputed state
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status: "disputed" as const } : o
      ),
    }))

    // 2. Create new dispute entity
    const newDispute: Dispute = {
      id: `dsp-${orderId.split("-")[1] || Date.now()}`,
      orderId,
      buyerId: order.buyerId,
      buyerName: order.buyerName,
      sellerId: order.sellerId,
      sellerName: order.sellerName,
      movieName: order.movieName,
      showtime: order.showtime,
      date: order.date,
      amount: order.sellingPrice,
      issueCategory: category,
      description,
      evidenceUrl,
      status: "open",
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderId: order.buyerId,
          senderName: order.buyerName,
          senderRole: "buyer",
          message: description,
          timestamp: new Date().toISOString(),
        },
        {
          id: `msg-sys-${Date.now()}`,
          senderId: "system",
          senderName: "BlackTicket Safety Bot",
          senderRole: "admin",
          message: "Dispute opened. Payout frozen. An admin will review details and evidence within 30 minutes.",
          timestamp: new Date().toISOString(),
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // 3. Log fraud risk alert (suspicious case)
    const fraudAlert: FraudLog = {
      id: `frd-${Date.now()}`,
      userId: order.sellerId,
      userName: order.sellerName,
      activityType: "screenshot_attempt", // flagged
      description: `Dispute filed by ${order.buyerName} for '${order.movieName}' (Category: ${category})`,
      riskScore: "medium",
      timestamp: new Date().toISOString(),
      deviceInfo: order.deviceFingerprint || "Mobile App",
      ipAddress: "192.168.1.1",
    }

    set((state) => ({
      disputes: [newDispute, ...state.disputes],
      fraudLogs: [fraudAlert, ...state.fraudLogs],
    }))
  },

  verifyListing: (listingId, status, reason) => {
    set((state) => {
      const updatedListings = state.listings.map((l) =>
        l.id === listingId ? { ...l, status } : l
      )
      
      const listing = state.listings.find((l) => l.id === listingId)
      
      // If rejected, log fraud alert if trust is low
      const newLogs = [...state.fraudLogs]
      if (status === "rejected" && listing) {
        newLogs.unshift({
          id: `frd-${Date.now()}`,
          userId: listing.sellerId,
          userName: listing.sellerName,
          activityType: "duplicate_upload",
          description: `Ticket listing ${listingId} rejected by Admin: ${reason || "Failed image authenticity check"}`,
          riskScore: "high",
          timestamp: new Date().toISOString(),
          deviceInfo: "Admin Web Panel",
          ipAddress: "127.0.0.1",
        })
      }

      return {
        listings: updatedListings,
        fraudLogs: newLogs,
      }
    })
  },

  resolveDispute: (disputeId, resolution) => {
    const dispute = get().disputes.find((d) => d.id === disputeId)
    if (!dispute) return

    set((state) => {
      // 1. Resolve dispute status
      const updatedDisputes = state.disputes.map((d) =>
        d.id === disputeId
          ? {
              ...d,
              status: (resolution === "refund_buyer" ? "resolved_refunded" : "resolved_released") as DisputeStatus,
              updatedAt: new Date().toISOString(),
            }
          : d
      )

      // 2. Resolve order status
      const updatedOrders = state.orders.map((o) =>
        o.id === dispute.orderId
          ? { ...o, status: (resolution === "refund_buyer" ? "refunded" : "completed") as OrderStatus }
          : o
      )

      // 3. Create refund or payout transactions
      const actionTxn: Transaction = {
        id: `txn-${Date.now()}`,
        orderId: dispute.orderId,
        userId: resolution === "refund_buyer" ? dispute.buyerId : dispute.sellerId,
        amount: dispute.amount,
        type: resolution === "refund_buyer" ? "refund" : "escrow_release",
        status: "completed",
        description: `Dispute resolution action: ${resolution === "refund_buyer" ? "Refunded buyer" : "Released to seller"}`,
        timestamp: new Date().toISOString(),
      }

      return {
        disputes: updatedDisputes,
        orders: updatedOrders,
        transactions: [actionTxn, ...state.transactions],
      }
    })
  },

  freezeUser: (userId, isFrozen) => {
    set((state) => {
      // Flag user as frozen
      const updatedLogs = [...state.fraudLogs]
      if (isFrozen) {
        updatedLogs.unshift({
          id: `frd-${Date.now()}`,
          userId,
          userName: "Rahul Verma", // mock
          activityType: "rapid_listings",
          description: `User account locked by Admin intervention`,
          riskScore: "high",
          timestamp: new Date().toISOString(),
          deviceInfo: "Admin Web Panel",
          ipAddress: "127.0.0.1",
        })
      }
      
      return {
        fraudLogs: updatedLogs,
      }
    })
  },
}))
