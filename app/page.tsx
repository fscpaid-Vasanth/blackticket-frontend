"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useListingStore } from "../lib/store/listingStore"
import { useAuthStore } from "../lib/store/authStore"
import { MOVIES, THEATRES } from "../lib/constants"
import { formatPrice } from "../lib/utils"
import ListingCard from "../components/listings/ListingCard"
import AuthModals from "../components/auth/AuthModals"
import { 
  Compass, 
  PlusSquare, 
  ShieldCheck, 
  TrendingUp, 
  Clock, 
  Sparkles, 
  Info,
  DollarSign,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  Zap,
  Ticket,
  Search,
  MapPin,
  Star,
  Users,
  AlertTriangle,
  Lock,
  ThumbsUp,
  CircleCheck,
  ShieldAlert
} from "lucide-react"

export default function Home() {
  const router = useRouter()
  const { city, setCity, listings } = useListingStore()
  const { user } = useAuthStore()

  // Search Specs State
  const [searchMovie, setSearchMovie] = useState("all")
  const [searchTheatre, setSearchTheatre] = useState("all")
  const [searchTiming, setSearchTiming] = useState("any")

  // Filter listings based on active status and selected city
  const cityListings = listings.filter(
    (l) => l.status === "active" && l.city === city
  )

  // Last-minute deals (Discount >= 35%)
  const lastMinuteDeals = cityListings
    .filter((l) => l.discountPercentage >= 35)
    .slice(0, 3)

  // Carousel of movies in active city
  const activeMovies = MOVIES.filter(m => (m.cities as readonly string[]).includes(city))

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  // Auth Modal State inside page (for Hero CTAs if needed)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin")

  const handleFindDeals = () => {
    let url = `/listings?city=${city}`
    if (searchMovie !== "all") url += `&movie=${searchMovie}`
    if (searchTheatre !== "all") url += `&theatre=${searchTheatre}`
    if (searchTiming !== "any") url += `&timing=${searchTiming}`
    router.push(url)
  }

  const triggerAuth = (tab: "signin" | "signup") => {
    setAuthTab(tab)
    setIsAuthOpen(true)
  }

  const faqs = [
    {
      q: "How does the escrow payment system protect me?",
      a: "When a buyer pays for a ticket, the funds are securely held in BlackTicket's escrow wallet. The seller does not get paid instantly. Funds are only released to the seller 30 minutes after the showtime, provided the buyer does not file a dispute.",
    },
    {
      q: "How are tickets authenticated to prevent double scanning?",
      a: "All uploaded tickets are moderated by our review team. Sellers are verified, and duplicate files/barcodes are immediately flagged. If a seller lists a duplicate ticket, their profile is frozen, they are reported, and the buyer is refunded 100% of their money.",
    },
    {
      q: "What is the dispute window?",
      a: "If there is any issue at the cinema gate (e.g. invalid QR, already occupied seats), the buyer must file a dispute on their dashboard within 30 minutes after showtime. Payouts are immediately frozen and resolved manually by admins.",
    },
    {
      q: "Why can't I see the QR code before purchasing?",
      a: "To prevent duplicate downloads, all QR codes and barcodes are heavily blurred and masked on the browse details page. Only after a successful escrow purchase is the fully watermarked ticket unlocked.",
    },
  ]

  const testimonials = [
    {
      name: "Aditya Hegde",
      role: "Buyer",
      city: "Bengaluru",
      review: "Caught Leo IMAX tickets at 40% off just 2 hours before the show! Seamless unlocking and the watermark guaranteed entry at PVR. Absolute lifesaver.",
      stars: 5,
    },
    {
      name: "Priya Raman",
      role: "Seller",
      city: "Chennai",
      review: "Had a family emergency and couldn't go for Ponniyin Selvan. Listed the tickets on BlackTicket, approved in 10 mins, sold in 5! Escrow payout was credited next morning.",
      stars: 5,
    },
    {
      name: "Rohan Verma",
      role: "Buyer",
      city: "Bengaluru",
      review: "Awesome premium service. Clean responsive UI, masked barcodes, and clear escrow rules build real trust. Never buying from random social groups again.",
      stars: 5,
    }
  ]

  return (
    <div className="space-y-20 pb-12">
      
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative rounded-[2.5rem] overflow-hidden py-20 px-6 sm:px-12 bg-black border border-border/80 shadow-[0_0_50px_rgba(255,229,0,0.03)] flex flex-col lg:flex-row items-center justify-between gap-12">
        {/* Cinematic Backdrop glow overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,229,0,0.1),transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        
        {/* Left Side: Copywriting */}
        <div className="relative max-w-2xl space-y-6 text-left z-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 py-1.5 px-3.5 text-[10px] sm:text-xs font-black uppercase text-primary tracking-wider animate-pulse">
            <Zap className="h-3.5 w-3.5 fill-primary" />
            100% Secure Cinema Escrow holding
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.05] text-foreground uppercase">
            Recover Money From <span className="text-primary text-glow">Last-Minute</span> Movie Cancellations
          </h1>
          
          <div className="text-sm sm:text-base text-muted-foreground font-semibold max-w-xl leading-relaxed">
            Plans changed at the last hour? Don't let your movie tickets go to waste. Resell securely or grab verified tickets at deep discounts in <span className="text-foreground font-black underline decoration-primary decoration-2">{city}</span>:
          </div>

          {/* Cinematic Pictorial Resale Workflow Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2 z-10 relative">
            
            {/* Step 1: Resell */}
            <div className="rounded-2xl border border-border/80 bg-secondary/15 p-4 space-y-2 relative overflow-hidden group hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,229,0,0.05)]">
              <div className="absolute top-2 right-3.5 text-base font-black text-primary/15 tracking-tighter select-none">01</div>
              <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-glow">
                <Ticket className="h-4.5 w-4.5 rotate-[-15deg]" />
              </div>
              <span className="text-xs font-black text-foreground uppercase tracking-wide block">List Unused Seats</span>
              <p className="text-[10px] leading-relaxed text-muted-foreground font-bold">
                List tickets within minutes of showtime. Recover 100% of your movie cancellation expenses.
              </p>
            </div>

            {/* Step 2: Escrow Protection */}
            <div className="rounded-2xl border border-border/80 bg-secondary/15 p-4 space-y-2 relative overflow-hidden group hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,229,0,0.05)]">
              <div className="absolute top-2 right-3.5 text-base font-black text-primary/15 tracking-tighter select-none">02</div>
              <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-glow">
                <Lock className="h-4.5 w-4.5" />
              </div>
              <span className="text-xs font-black text-foreground uppercase tracking-wide block">Escrow Protected</span>
              <p className="text-[10px] leading-relaxed text-muted-foreground font-bold">
                Funds are held in a secure central escrow hold. Payouts are safely frozen until showtime checks.
              </p>
            </div>

            {/* Step 3: Verified Entry */}
            <div className="rounded-2xl border border-border/80 bg-secondary/15 p-4 space-y-2 relative overflow-hidden group hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,229,0,0.05)]">
              <div className="absolute top-2 right-3.5 text-base font-black text-primary/15 tracking-tighter select-none">03</div>
              <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-glow">
                <Compass className="h-4.5 w-4.5 animate-spin-slow" />
              </div>
              <span className="text-xs font-black text-foreground uppercase tracking-wide block">Instant Movie Entry</span>
              <p className="text-[10px] leading-relaxed text-muted-foreground font-bold">
                Tickets are unlocked with custom anti-fraud watermarks. Scan directly at cinema gate.
              </p>
            </div>

          </div>

          {/* Glowing CTAs */}
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/listings"
              className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary text-primary-foreground font-black text-sm uppercase tracking-wider px-7 shadow-[0_4px_25px_rgba(255,229,0,0.35)] hover:shadow-[0_4px_30px_rgba(255,229,0,0.5)] hover:scale-[1.03] active:scale-95 transition-all duration-300"
            >
              <Compass className="h-4.5 w-4.5" />
              Buy Tickets
            </Link>
            <Link
              href="/sell"
              className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-secondary border border-border text-foreground font-black text-sm uppercase tracking-wider px-7 hover:bg-secondary/85 hover:border-primary/50 hover:scale-[1.03] active:scale-95 transition-all duration-300"
            >
              <PlusSquare className="h-4.5 w-4.5" />
              Sell Tickets
            </Link>
          </div>

          {/* Quick Stats Badges */}
          <div className="flex flex-wrap gap-5 pt-4 text-xs font-bold text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Verified Authenticity
            </div>
            <div className="flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-primary" />
              Masked QR Codes
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-primary" />
              Instant Bank Payout
            </div>
          </div>
        </div>

        {/* Right Side: Floating premium Ticket cards mockup */}
        <div className="relative w-full max-w-sm aspect-square shrink-0 hidden lg:flex items-center justify-center z-10">
          
          {/* Main Floating ticket */}
          <div className="absolute w-72 bg-gradient-to-br from-secondary/80 to-card border border-primary/20 rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rotate-[-6deg] translate-x-[-15px] translate-y-[-20px] transition-transform hover:rotate-0 hover:scale-105 duration-500 cursor-pointer">
            <div className="flex justify-between items-start">
              <span className="text-[8px] font-black uppercase bg-primary text-primary-foreground py-0.5 px-1.5 rounded">
                Today 19:30
              </span>
              <span className="text-[9px] font-extrabold text-primary">35% OFF</span>
            </div>
            <h3 className="text-sm font-black uppercase text-foreground mt-2 tracking-wide">Leo (IMAX Tamil)</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">Sathyam Cinemas (SPI)</p>
            <div className="border-t border-dashed border-border/80 my-3" />
            <div className="flex justify-between items-center text-xs">
              <div>
                <span className="text-[8px] text-muted-foreground block uppercase">Seats Row</span>
                <span className="font-extrabold text-foreground">H-12, H-13</span>
              </div>
              <div className="text-right">
                <span className="text-[8px] text-zinc-500 block line-through">₹480</span>
                <span className="text-sm font-black text-primary">₹320</span>
              </div>
            </div>
          </div>

          {/* Underlay Floating ticket */}
          <div className="absolute w-72 bg-gradient-to-br from-secondary/50 to-card/50 border border-border rounded-2xl p-4 shadow-2xl rotate-[8deg] translate-x-[35px] translate-y-[35px] opacity-60 pointer-events-none">
            <div className="flex justify-between items-start">
              <span className="text-[8px] font-black uppercase bg-secondary text-zinc-400 py-0.5 px-1.5 rounded">
                Tomorrow 21:45
              </span>
              <span className="text-[9px] font-extrabold text-zinc-400">40% OFF</span>
            </div>
            <h3 className="text-sm font-black uppercase text-zinc-400 mt-2 tracking-wide">Jailer (IMAX 2D)</h3>
            <p className="text-[10px] text-zinc-500 mt-0.5">Escape Cinemas (SPI)</p>
            <div className="border-t border-dashed border-border/80 my-3" />
            <div className="flex justify-between items-center text-xs">
              <div>
                <span className="text-[8px] text-zinc-500 block uppercase">Seats</span>
                <span className="font-extrabold text-zinc-400">F-3, F-4</span>
              </div>
              <div className="text-right">
                <span className="text-[8px] text-zinc-600 block line-through">₹720</span>
                <span className="text-sm font-black text-zinc-400">₹450</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. PREMIUM SEARCH SECTION */}
      <section className="rounded-3xl border border-border bg-card/45 p-6 shadow-xl relative z-20 -mt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          
          {/* City Toggle inside search */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1">
              <MapPin className="h-3 w-3 text-primary" />
              Active City
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value as "Bengaluru" | "Chennai")}
              className="h-10 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs font-bold text-foreground outline-none cursor-pointer focus:border-primary/50"
            >
              <option value="Bengaluru" className="bg-card">Bengaluru</option>
              <option value="Chennai" className="bg-card">Chennai</option>
            </select>
          </div>

          {/* Movie select */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Search Movie</label>
            <select
              value={searchMovie}
              onChange={(e) => setSearchMovie(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs font-bold text-foreground outline-none cursor-pointer focus:border-primary/50"
            >
              <option value="all" className="bg-card">All Movies</option>
              {activeMovies.map((m) => (
                <option key={m.id} value={m.id} className="bg-card">{m.title}</option>
              ))}
            </select>
          </div>

          {/* Theatre select */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Cinema Hall</label>
            <select
              value={searchTheatre}
              onChange={(e) => setSearchTheatre(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs font-bold text-foreground outline-none cursor-pointer focus:border-primary/50"
            >
              <option value="all" className="bg-card">All Theatres</option>
              {THEATRES.filter(t => t.city === city).map((t) => (
                <option key={t.id} value={t.id} className="bg-card">{t.name}</option>
              ))}
            </select>
          </div>

          {/* Search Trigger */}
          <button
            onClick={handleFindDeals}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-transform"
          >
            <Search className="h-4.5 w-4.5" />
            Find Deals
          </button>

        </div>
      </section>

      {/* 3. TRENDING MOVIES SECTION */}
      <section className="space-y-6" id="trending-movies">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <TrendingUp className="h-4 w-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-foreground">
              Trending Movies
            </h2>
          </div>
          <span className="text-xs font-bold text-muted-foreground">Active in {city}</span>
        </div>

        {/* Mobile Horizontal scrolling, Desktop Grid */}
        <div className="flex lg:grid lg:grid-cols-6 gap-4 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory">
          {activeMovies.slice(0, 6).map((movie) => (
            <Link 
              key={movie.id} 
              href={`/listings?movie=${movie.id}`}
              className="min-w-[150px] sm:min-w-[180px] lg:min-w-0 snap-start group relative aspect-[2/3] rounded-2xl overflow-hidden border border-border bg-secondary transition-all hover:border-primary/50 hover:scale-[1.02] shadow-lg shrink-0"
            >
              <img 
                src={movie.poster} 
                alt={movie.title} 
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90" />
              
              {/* Overlay details */}
              <div className="absolute bottom-3 left-3 right-3 space-y-1">
                <span className="text-[8px] font-black uppercase bg-primary text-primary-foreground px-1.5 py-0.5 rounded tracking-wide">
                  {movie.language}
                </span>
                <h3 className="text-xs font-black tracking-wide text-foreground line-clamp-1">
                  {movie.title}
                </h3>
                <p className="text-[9px] font-extrabold text-muted-foreground uppercase mt-0.5">
                  Verify Seats
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. LAST-MINUTE DEALS SECTION */}
      {lastMinuteDeals.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Zap className="h-4 w-4 text-glow-red" />
              </div>
              <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-foreground">
                Last-Minute Deals (Glow Pulse Borders)
              </h2>
            </div>
            <Link href="/listings" className="text-xs font-bold text-primary hover:underline">
              View all
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {lastMinuteDeals.map((listing) => (
              <div key={listing.id} className="relative rounded-2xl overflow-hidden p-[1px] bg-gradient-to-r from-primary/30 via-transparent to-primary/30 animate-[pulse-glow_2s_infinite]">
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. HOW IT WORKS SECTION */}
      <section className="rounded-3xl border border-border bg-card/25 p-6 sm:p-10 space-y-10" id="how-it-works">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-foreground">
            Audited 3-Step Process
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground font-semibold">
            BlackTicket secures transactions using an audited trust-escrow system. Payout is guaranteed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Step 1 */}
          <div className="relative p-5 rounded-2xl bg-secondary/30 border border-border space-y-3.5 hover:border-primary/30 transition-colors">
            <span className="absolute top-4 right-4 text-3xl font-black text-primary/10">01</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <PlusSquare className="h-5 w-5" />
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-foreground tracking-wide uppercase">
              1. Upload ticket
            </h3>
            <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
              Drag-drop ticket PDF invoice or screenshot receipt. Set price. Barcodes remain 100% masked.
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative p-5 rounded-2xl bg-secondary/30 border border-border space-y-3.5 hover:border-primary/30 transition-colors">
            <span className="absolute top-4 right-4 text-3xl font-black text-primary/10">02</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-foreground tracking-wide uppercase">
              2. Secured Escrow Pay
            </h3>
            <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
              Buyer checks out securely. Funds are held in a secure vault, and watermarked ticket unlocks inside dashboard.
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative p-5 rounded-2xl bg-secondary/30 border border-border space-y-3.5 hover:border-primary/30 transition-colors">
            <span className="absolute top-4 right-4 text-3xl font-black text-primary/10">03</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <DollarSign className="h-5 w-5" />
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-foreground tracking-wide uppercase">
              3. Showtime Clearance
            </h3>
            <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
              If no scan failure disputes occur within 30 mins after show start, the payout releases instantly to seller wallet.
            </p>
          </div>

        </div>
      </section>

      {/* 6. TRUST & SAFETY SECTION */}
      <section className="space-y-6" id="safety">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-foreground">
            Complete Security Guards
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Escrow */}
          <div className="rounded-2xl border border-border bg-card/25 p-5 space-y-3 hover:border-primary/25 transition-all">
            <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Lock className="h-4.5 w-4.5 text-primary text-glow" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wide text-foreground">Escrow Protection</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Funds are secured in central holdings. Sellers only receive payment after showtime scans clear successfully.
            </p>
          </div>

          {/* Card 2: Masking */}
          <div className="rounded-2xl border border-border bg-card/25 p-5 space-y-3 hover:border-primary/25 transition-all">
            <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Ticket className="h-4.5 w-4.5 text-primary text-glow" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wide text-foreground">QR Blurring & Mask</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              QRs and barcodes remain pixelated before transactions finish, bailing out screenshot duplicate risks.
            </p>
          </div>

          {/* Card 3: Fraud */}
          <div className="rounded-2xl border border-border bg-card/25 p-5 space-y-3 hover:border-primary/25 transition-all">
            <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <ShieldAlert className="h-4.5 w-4.5 text-primary text-glow" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wide text-foreground">Anti-Fraud Logs</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              System flags screenshot gestures, duplicate uploads, rapid IP flips to freeze malicious accounts immediately.
            </p>
          </div>

          {/* Card 4: Watermarking */}
          <div className="rounded-2xl border border-border bg-card/25 p-5 space-y-3 hover:border-primary/25 transition-all">
            <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Users className="h-4.5 w-4.5 text-primary text-glow" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wide text-foreground">Verified Sellers</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Resellers carry public trust scores computed from past entry reviews. Suspicious ratings are locked out.
            </p>
          </div>

        </div>
      </section>

      {/* 7. PREMIUM TESTIMONIALS SECTION */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-[9px] font-black uppercase text-primary tracking-wider block">Audited Reviews</span>
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-foreground">
            What Resellers & Buyers Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div 
              key={idx} 
              className="rounded-2xl border border-border bg-card/20 p-5 space-y-4 hover:border-primary/20 transition-all flex flex-col justify-between"
            >
              <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed italic">
                "{t.review}"
              </p>
              
              <div className="flex items-center justify-between border-t border-border/50 pt-3 mt-2">
                <div>
                  <span className="text-xs font-black text-foreground block">{t.name}</span>
                  <span className="text-[9px] text-muted-foreground font-bold">{t.role} ({t.city})</span>
                </div>
                
                <div className="flex gap-0.5 text-primary">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-primary" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FAQ ACCORDION SECTION */}
      <section className="space-y-6" id="faq">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <HelpCircle className="h-4 w-4" />
          </div>
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-foreground">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index
            return (
              <div 
                key={index} 
                className="rounded-2xl border border-border bg-card/10 overflow-hidden transition-colors hover:bg-card/20"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="flex w-full items-center justify-between p-4 sm:p-5 text-left text-xs sm:text-sm font-extrabold text-foreground"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`h-4 w-4 text-primary transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-[11px] sm:text-xs text-muted-foreground leading-relaxed animate-in fade-in slide-in-from-top-1 duration-150">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border/60 pt-10 pb-4 text-center space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-left max-w-4xl mx-auto text-[11px] font-bold text-muted-foreground">
          <div className="space-y-2">
            <span className="text-xs font-black uppercase text-foreground block tracking-wider">Company</span>
            <Link href="/" className="block hover:text-primary transition-colors">About Us</Link>
            <Link href="/" className="block hover:text-primary transition-colors">Platform Pricing</Link>
            <Link href="/" className="block hover:text-primary transition-colors">Escrow Trust</Link>
          </div>
          <div className="space-y-2">
            <span className="text-xs font-black uppercase text-foreground block tracking-wider">Cinema Hubs</span>
            <span className="block hover:text-primary transition-colors cursor-pointer" onClick={() => setCity("Bengaluru")}>Bengaluru</span>
            <span className="block hover:text-primary transition-colors cursor-pointer" onClick={() => setCity("Chennai")}>Chennai</span>
          </div>
          <div className="space-y-2">
            <span className="text-xs font-black uppercase text-foreground block tracking-wider">Legal Security</span>
            <Link href="/" className="block hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="/" className="block hover:text-primary transition-colors">Terms of Sale</Link>
            <Link href="/" className="block hover:text-primary transition-colors">Dispute Policy</Link>
          </div>
          <div className="space-y-2">
            <span className="text-xs font-black uppercase text-foreground block tracking-wider">Direct Channels</span>
            <span className="block hover:text-primary transition-colors">support@blackticket.in</span>
            <span className="block hover:text-primary transition-colors">Chat mediation logs</span>
          </div>
        </div>

        <div className="border-t border-border/40 pt-6 space-y-4">
          <div className="flex items-center justify-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground font-black text-xs">
              <Ticket className="h-3.5 w-3.5 rotate-[-15deg]" />
            </div>
            <span className="text-sm font-black tracking-tighter text-glow text-foreground">
              BLACK<span className="text-primary">TICKET</span>
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground font-bold max-w-sm mx-auto leading-normal">
            Bengaluru & Chennai Resale Marketplace. Phase 1 Frontend MVP. Secured payments processed through simulated escrow accounts. All rights reserved © 2026.
          </p>
        </div>
      </footer>

      {/* Auth Modals integrated directly in page as well for triggers */}
      <AuthModals 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        initialTab={authTab}
      />

    </div>
  )
}
