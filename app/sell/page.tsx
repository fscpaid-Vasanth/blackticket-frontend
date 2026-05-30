"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { useListingStore } from "../../lib/store/listingStore"
import { useAuthStore } from "../../lib/store/authStore"
import { MOVIES, THEATRES, CityType } from "../../lib/constants"
import { formatPrice } from "../../lib/utils"
import { 
  Upload, 
  MapPin, 
  Film, 
  IndianRupee, 
  Info, 
  Eye, 
  CheckCircle,
  FileImage,
  ArrowRight,
  ArrowLeft,
  Coins,
  ShieldCheck,
  AlertTriangle,
  Loader2
} from "lucide-react"

export default function SellTicketPage() {
  const router = useRouter()
  const { createListing, city } = useListingStore()
  const { user, addNotification } = useAuthStore()

  // Step state: 1: Upload, 2: Details, 3: Pricing, 4: Preview/Submit
  const [step, setStep] = useState(1)
  const [isUploading, setIsUploading] = useState(false)
  const [ticketFile, setTicketFile] = useState<string | null>(null)
  const [fileName, setFileName] = useState("")

  // Form Fields State
  const [sellCity, setSellCity] = useState<"Bengaluru" | "Chennai">(city)
  const [selectedMovieId, setSelectedMovieId] = useState("m-leo")
  const [selectedTheatreId, setSelectedTheatreId] = useState("chn-sathyam")
  const [showDate, setShowDate] = useState("")
  const [showTime, setShowTime] = useState("")
  const [seatsList, setSeatsList] = useState("")
  const [originalPrice, setOriginalPrice] = useState("")
  const [sellingPrice, setSellingPrice] = useState("")
  const [sellerNotes, setSellerNotes] = useState("")

  // Mock Upload Handler
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    simulateUpload("movie-ticket-pdf-receipt.pdf")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      simulateUpload(e.target.files[0].name)
    }
  }

  const simulateUpload = (name: string) => {
    setIsUploading(true)
    setFileName(name)
    
    // simulated extraction latency
    setTimeout(() => {
      setIsUploading(false)
      setTicketFile("uploaded")
      
      // Smart Auto-extract dummy autofill
      setShowDate(new Date().toISOString().split("T")[0])
      setShowTime("19:30")
      setSeatsList("J-15, J-16")
      setOriginalPrice("480")
      setSellingPrice("300")
      
      // Auto advance to next step for excellent UX
      setStep(2)
    }, 1500)
  }

  const selectedMovie = MOVIES.find((m) => m.id === selectedMovieId)
  const selectedTheatre = THEATRES.find((t) => t.id === selectedTheatreId)

  // Calculations
  const calculatedDiscount = () => {
    const orig = parseFloat(originalPrice)
    const sell = parseFloat(sellingPrice)
    if (!orig || !sell || sell >= orig) return 0
    return Math.round(((orig - sell) / orig) * 100)
  }

  const isProfit = () => {
    const orig = parseFloat(originalPrice)
    const sell = parseFloat(sellingPrice)
    return orig && sell && sell > orig
  }

  const handleSubmitListing = async () => {
    if (!user) {
      router.push("/login")
      return
    }

    // Prepare seats array
    const seatsArray = seatsList.split(",").map((s) => s.trim()).filter((s) => s !== "")

    try {
      await createListing({
        movieId: selectedMovieId,
        movieName: selectedMovie?.title || "Unknown Movie",
        moviePoster: selectedMovie?.poster || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=300",
        theatreId: selectedTheatreId,
        theatreName: selectedTheatre?.name || "Unknown Theatre",
        city: sellCity,
        showtime: showTime,
        date: showDate,
        seats: seatsArray,
        originalPrice: parseFloat(originalPrice),
        sellingPrice: parseFloat(sellingPrice),
        ticketUrl: "/unlocked-ticket-sample.png",
        blurTicketUrl: "/mock-blurred-ticket.png",
        notes: sellerNotes,
      })

      addNotification(
        "Ticket Listing Moderation Queue",
        `Your listing for '${selectedMovie?.title}' has been sent to the admin team for authentication. Check 'My Listings' for status.`,
        "info"
      )

      // Redirect to seller dashboard listings
      router.push("/my-listings")
    } catch (e) {
      alert("Submission error. Please try again.")
    }
  }

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      
      {/* Wizard Header Progress */}
      <div className="space-y-3.5">
        <div>
          <span className="text-[10px] font-black uppercase text-primary tracking-wider">Seller Center</span>
          <h1 className="text-xl font-black uppercase tracking-tight text-foreground">List a Ticket for Resale</h1>
        </div>

        {/* Progress Dots */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { n: 1, label: "Upload" },
            { n: 2, label: "Details" },
            { n: 3, label: "Pricing" },
            { n: 4, label: "Review" }
          ].map((s) => (
            <div key={s.n} className="space-y-1">
              <div className={`h-1.5 rounded-full transition-all ${
                step >= s.n ? "bg-primary shadow-[0_0_8px_#ffe500]" : "bg-muted"
              }`} />
              <span className={`text-[9px] font-black uppercase block text-center ${
                step === s.n ? "text-primary" : "text-muted-foreground"
              }`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* STEP CONTENT PANELS */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xl relative">
        <div className="absolute inset-0 bg-radial-gradient from-primary/5 to-transparent pointer-events-none" />
        
        {step === 1 && (
          /* Step 1: Upload ticket PDF/Image */
          <div className="space-y-6 text-center z-10 relative">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-foreground">Upload Ticket File</h3>
              <p className="text-[11px] text-muted-foreground">PDF invoice receipt, confirmation image, or Booking screenshot.</p>
            </div>

            {/* Drop Zone */}
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="border-2 border-dashed border-border/80 hover:border-primary/50 bg-secondary/30 hover:bg-secondary/40 rounded-2xl p-10 cursor-pointer flex flex-col items-center justify-center gap-3 transition-colors relative"
            >
              <input
                type="file"
                accept="image/*,application/pdf"
                id="ticket-file-input"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />

              {isUploading ? (
                <>
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                  <span className="text-xs font-black text-foreground">Extracting PDF details...</span>
                  <div className="w-48 h-1 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary animate-[shimmer_1.5s_infinite]" style={{ width: '60%' }} />
                  </div>
                </>
              ) : (
                <>
                  <Upload className="h-10 w-10 text-primary animate-pulse" />
                  <div className="space-y-1">
                    <span className="text-xs font-black text-foreground block">
                      Click to Browse or Drag File Here
                    </span>
                    <span className="text-[10px] text-muted-foreground font-semibold">
                      Supports PNG, JPG, PDF up to 5MB
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Security notice */}
            <div className="flex items-start gap-2.5 text-left p-3.5 rounded-xl bg-secondary/30 border border-border text-[10px] text-muted-foreground leading-normal">
              <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
              <div>
                <span className="font-extrabold text-foreground block">Guaranteed File Security</span>
                We use secure scanning servers to extract barcode metadata. Your QR remains fully masked and will never be shared publicly.
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          /* Step 2: Enter Details */
          <div className="space-y-4 z-10 relative">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-foreground">Specify Cinema specs</h3>
              <p className="text-[10px] text-muted-foreground">Verify cinema details extracted from your upload</p>
            </div>

            {/* City */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">City Location</label>
              <div className="flex gap-3">
                {["Bengaluru", "Chennai"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setSellCity(c as "Bengaluru" | "Chennai")
                      // Set default theatres based on city
                      setSelectedTheatreId(c === "Bengaluru" ? "blr-pvr-forum" : "chn-sathyam")
                    }}
                    className={`flex-1 h-9 rounded-lg border text-xs font-extrabold transition-all ${
                      sellCity === c 
                        ? "bg-primary text-primary-foreground border-primary" 
                        : "bg-secondary/40 text-foreground border-border hover:border-primary/20"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Movie */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Select Movie</label>
              <select
                value={selectedMovieId}
                onChange={(e) => setSelectedMovieId(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-secondary/45 px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
              >
                {MOVIES.filter(m => (m.cities as readonly string[]).includes(sellCity)).map((m) => (
                  <option key={m.id} value={m.id} className="bg-card">{m.title}</option>
                ))}
              </select>
            </div>

            {/* Theatre */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Cinema Hall</label>
              <select
                value={selectedTheatreId}
                onChange={(e) => setSelectedTheatreId(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-secondary/45 px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
              >
                {THEATRES.filter((t) => t.city === sellCity).map((t) => (
                  <option key={t.id} value={t.id} className="bg-card">{t.name}</option>
                ))}
              </select>
            </div>

            {/* DateTime, seats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Show Date</label>
                <input
                  type="date"
                  value={showDate}
                  onChange={(e) => setShowDate(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-secondary/45 px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Showtime Slot</label>
                <input
                  type="time"
                  value={showTime}
                  onChange={(e) => setShowTime(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-secondary/45 px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Seats (Comma Separated)</label>
              <input
                type="text"
                value={seatsList}
                onChange={(e) => setSeatsList(e.target.value)}
                placeholder="H-12, H-13"
                className="h-9 w-full rounded-lg border border-border bg-secondary/45 px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
              />
            </div>

            {/* Wizard Navigation */}
            <div className="flex gap-4 pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 h-10 rounded-xl bg-secondary border border-border text-foreground font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow-lg shadow-primary/10"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          /* Step 3: Pricing */
          <div className="space-y-4 z-10 relative">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-foreground">Set Resell Pricing</h3>
              <p className="text-[10px] text-muted-foreground">Original invoice price vs your discounted resale pricing</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Original Total Cost</label>
                <div className="relative">
                  <span className="absolute top-2.5 left-2.5 text-xs font-bold text-muted-foreground">₹</span>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="480"
                    className="h-9 w-full rounded-lg border border-border bg-secondary/45 pl-6 pr-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Selling Price</label>
                <div className="relative">
                  <span className="absolute top-2.5 left-2.5 text-xs font-bold text-muted-foreground">₹</span>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    placeholder="300"
                    className="h-9 w-full rounded-lg border border-border bg-secondary/45 pl-6 pr-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
                  />
                </div>
              </div>
            </div>

            {/* Calculations outputs */}
            {originalPrice && sellingPrice && (
              <div className="rounded-xl border border-border bg-secondary/20 p-3.5 space-y-2">
                {isProfit() ? (
                  <div className="flex items-center gap-2 text-[10px] font-bold text-accent">
                    <AlertTriangle className="h-4.5 w-4.5" />
                    <span>Reselling at a profit is prohibited. Please set a discounted price.</span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-muted-foreground">Resale Discount Rate</span>
                    <span className="text-primary font-black uppercase bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                      {calculatedDiscount()}% OFF
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Seller Note (Optional)</label>
              <textarea
                value={sellerNotes}
                onChange={(e) => setSellerNotes(e.target.value)}
                placeholder="E.g. plans changed, awesome middle-row screen seats, selling urgent..."
                rows={3}
                className="w-full rounded-lg border border-border bg-secondary/45 p-2.5 text-xs font-bold text-foreground outline-none focus:border-primary/50"
              />
            </div>

            {/* Wizard Navigation */}
            <div className="flex gap-4 pt-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 h-10 rounded-xl bg-secondary border border-border text-foreground font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                disabled={isProfit() || !originalPrice || !sellingPrice}
                className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow-lg shadow-primary/10 disabled:opacity-50"
              >
                Review Listing
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          /* Step 4: Review and Submit */
          <div className="space-y-6 z-10 relative">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-foreground">Review & Submit</h3>
              <p className="text-[10px] text-muted-foreground">Please audit details before submitting for moderation.</p>
            </div>

            {/* Resale Summary Mockup */}
            <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-3">
              <div className="flex justify-between items-center border-b border-border/40 pb-2.5">
                <div>
                  <h4 className="text-sm font-black text-foreground uppercase">{selectedMovie?.title}</h4>
                  <span className="text-[10px] text-muted-foreground font-bold">{selectedTheatre?.name} ({sellCity})</span>
                </div>
                <span className="text-xs font-black text-primary bg-primary/10 px-2 py-0.5 rounded">
                  {calculatedDiscount()}% OFF
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px] leading-relaxed">
                <div>
                  <span className="text-muted-foreground block text-[9px] uppercase tracking-wider">Date & Time</span>
                  <span className="font-extrabold text-foreground">{showDate} @ {showTime}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[9px] uppercase tracking-wider">Seats Listed</span>
                  <span className="font-extrabold text-foreground">{seatsList}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[9px] uppercase tracking-wider">Original Cost</span>
                  <span className="font-bold text-muted-foreground line-through">{formatPrice(parseFloat(originalPrice))}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[9px] uppercase tracking-wider">Resell Price</span>
                  <span className="font-black text-primary">{formatPrice(parseFloat(sellingPrice))}</span>
                </div>
              </div>
            </div>

            {/* Warning block */}
            <div className="rounded-xl bg-accent/5 border border-accent/25 p-3.5 text-[10px] text-muted-foreground leading-normal flex items-start gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-accent shrink-0 mt-0.5" />
              <p>
                Uploading an already used or duplicate ticket barcode is subject to account suspension and escrow freezes. Payout is held in secure escrow vaults until 30 minutes post show.
              </p>
            </div>

            {/* Wizard Navigation */}
            <div className="flex gap-4 pt-1">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 h-10 rounded-xl bg-secondary border border-border text-foreground font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Edit Specs
              </button>
              <button
                type="button"
                onClick={handleSubmitListing}
                className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow-lg shadow-primary/20"
              >
                <CheckCircle className="h-4 w-4 text-primary-foreground" />
                Submit Resale
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
