export type UserRole = "buyer" | "seller" | "admin";

export interface User {
  id: string;
  phone: string;
  name: string;
  email?: string;
  avatar?: string;
  role: UserRole;
  trustScore: number; // 0 to 100
  ratingCount: number;
  verified: boolean;
  joinedDate: string;
  walletBalance: number;
  escrowBalance: number;
  status: "active" | "frozen";
}

export interface Movie {
  id: string;
  title: string;
  poster: string;
  banner: string;
  genre: string[];
  duration: string; // e.g. "2h 45m"
  rating: string; // e.g. "UA 16+"
  language: string;
  cities: string[]; // ["Bengaluru", "Chennai"]
  activeListingsCount: number;
}

export interface Theatre {
  id: string;
  name: string;
  city: "Bengaluru" | "Chennai";
  location: string;
  rating: number;
  activeListingsCount: number;
}

export type ListingStatus = "pending" | "active" | "sold" | "rejected";

export interface Listing {
  id: string;
  movieId: string;
  movieName: string;
  moviePoster: string;
  theatreId: string;
  theatreName: string;
  city: "Bengaluru" | "Chennai";
  showtime: string; // e.g. "19:30"
  date: string; // e.g. "2026-05-26"
  seats: string[]; // e.g. ["H-12", "H-13"]
  originalPrice: number;
  sellingPrice: number;
  discountPercentage: number;
  sellerId: string;
  sellerName: string;
  sellerTrustScore: number;
  status: ListingStatus;
  ticketUrl: string; // PDF or image URL
  blurTicketUrl: string; // masked / blurred ticket preview
  notes?: string;
  createdAt: string;
}

export type OrderStatus = "pending" | "completed" | "disputed" | "refunded";

export interface Order {
  id: string;
  listingId: string;
  movieName: string;
  moviePoster: string;
  theatreName: string;
  city: "Bengaluru" | "Chennai";
  showtime: string;
  date: string;
  seats: string[];
  originalPrice: number;
  sellingPrice: number;
  fee: number; // marketplace service fee
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  sellerId: string;
  sellerName: string;
  status: OrderStatus;
  ticketUrl: string; // unlocked secure URL
  watermarkText: string; // e.g. "Purchased by Ramesh | TXN-98432 | 2026-05-25"
  transactionId: string;
  timestamp: string;
  rating?: number;
  deviceFingerprint?: string;
  downloadsCount: number;
  opensCount: number;
  lastOpenedAt?: string;
}

export type TransactionType = "credit" | "debit" | "escrow_hold" | "escrow_release" | "refund";

export interface Transaction {
  id: string;
  orderId?: string;
  userId: string;
  amount: number;
  type: TransactionType;
  status: "pending" | "completed" | "failed";
  description: string;
  timestamp: string;
}

export interface Escrow {
  id: string;
  orderId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  releaseTime: string; // showtime + 30 mins (the dispute window deadline)
  status: "held" | "released" | "disputed" | "refunded";
  description: string;
  createdAt: string;
}

export type DisputeCategory = "wrong_ticket" | "already_used" | "invalid_showtime" | "theatre_issue" | "other";
export type DisputeStatus = "open" | "under_review" | "resolved_refunded" | "resolved_released" | "cancelled";

export interface DisputeMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  message: string;
  timestamp: string;
}

export interface Dispute {
  id: string;
  orderId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  movieName: string;
  showtime: string;
  date: string;
  amount: number;
  issueCategory: DisputeCategory;
  description: string;
  evidenceUrl?: string;
  status: DisputeStatus;
  messages: DisputeMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "alert" | "dispute";
  read: boolean;
  timestamp: string;
}

export interface FraudLog {
  id: string;
  userId: string;
  userName: string;
  activityType: "duplicate_upload" | "device_switch" | "multiple_failed_otp" | "rapid_listings" | "screenshot_attempt";
  description: string;
  riskScore: "low" | "medium" | "high";
  timestamp: string;
  deviceInfo: string;
  ipAddress: string;
}

export interface DashboardStats {
  totalListings: number;
  completedTransactions: number;
  totalEscrowed: number;
  activeDisputes: number;
  fraudAlertsCount: number;
  totalUsers: number;
  weeklyRevenue: { date: string; amount: number }[];
  categoryDistribution: { name: string; value: number }[];
}
