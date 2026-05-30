"use client"

import React, { useMemo, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useListingStore } from "../../lib/store/listingStore"
import { MOVIES, THEATRES } from "../../lib/constants"
import ListingCard from "../../components/listings/ListingCard"
import { 
  Filter, 
  SlidersHorizontal, 
  RotateCcw, 
  Search, 
  MapPin, 
  Grid, 
  List,
  Sparkles,
  Info
} from "lucide-react"

function BrowseListingsContent() {
  const searchParams = useSearchParams()
  const movieParam = searchParams.get("movie")

  const {
    city,
    listings,
    searchQuery,
    selectedMovieId,
    selectedTheatreId,
    selectedTimeRange,
    selectedPriceMax,
    sortBy,
    setSearchQuery,
    setMovieId,
    setTheatreId,
    setTimeRange,
    setPriceMax,
    setSortBy,
    resetFilters,
  } = useListingStore()

  // Apply default movie query if present from URL parameter
  React.useEffect(() => {
    if (movieParam) {
      setMovieId(movieParam)
    }
  }, [movieParam, setMovieId])

  // Filter listings based on active status, city, search, movie, theatre, price and showtime
  const filteredListings = useMemo(() => {
    return listings
      .filter((listing) => {
        // 1. Status & City
        if (listing.status !== "active") return false
        if (listing.city !== city) return false

        // 2. Movie Title Search
        if (searchQuery.trim() !== "") {
          const q = searchQuery.toLowerCase()
          const matchesTitle = listing.movieName.toLowerCase().includes(q)
          const matchesTheatre = listing.theatreName.toLowerCase().includes(q)
          if (!matchesTitle && !matchesTheatre) return false
        }

        // 3. Movie ID Filter
        if (selectedMovieId !== "all" && listing.movieId !== selectedMovieId) return false

        // 4. Theatre ID Filter
        if (selectedTheatreId !== "all" && listing.theatreId !== selectedTheatreId) return false

        // 5. Price range
        if (listing.sellingPrice > selectedPriceMax) return false

        // 6. Time Range Filter
        if (selectedTimeRange !== "any") {
          const hour = parseInt(listing.showtime.split(":")[0])
          if (selectedTimeRange === "afternoon" && (hour < 12 || hour >= 16)) return false
          if (selectedTimeRange === "evening" && (hour < 16 || hour >= 20)) return false
          if (selectedTimeRange === "night" && (hour < 20 && hour >= 6)) return false
        }

        return true
      })
      .sort((a, b) => {
        // 7. Sorting logic
        if (sortBy === "discount") {
          return b.discountPercentage - a.discountPercentage
        }
        if (sortBy === "showtime") {
          // Compare dates first, then showtimes
          const showtimeA = new Date(`${a.date}T${a.showtime}:00`).getTime()
          const showtimeB = new Date(`${b.date}T${b.showtime}:00`).getTime()
          return showtimeA - showtimeB
        }
        if (sortBy === "price") {
          return a.sellingPrice - b.sellingPrice
        }
        // default: latest
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
  }, [listings, city, searchQuery, selectedMovieId, selectedTheatreId, selectedTimeRange, selectedPriceMax, sortBy])

  // Get active movies & theatres in the selected city for filters
  const cityMovies = MOVIES.filter((m) => (m.cities as readonly string[]).includes(city))
  const cityTheatres = THEATRES.filter((t) => t.city === city)

  return (
    <div className="space-y-6">
      
      {/* Search Header Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-border/80 pb-5">
        <div>
          <span className="text-[10px] font-black uppercase text-primary tracking-wider flex items-center gap-1.5 mb-1 animate-pulse">
            <Sparkles className="h-3 w-3" />
            Authenticated Resales
          </span>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
            Browse Tickets in <span className="text-primary">{city}</span>
          </h1>
        </div>

        {/* Global Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute top-2.5 left-3.5 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search movie or theatre..."
            className="h-10 w-full rounded-xl border border-border bg-card/45 pl-10 pr-4 text-xs font-bold text-foreground outline-none transition-all focus:border-primary/50 focus:bg-card/75"
          />
        </div>
      </div>

      {/* Main Browse Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Side: Filter Sidebar */}
        <aside className="lg:col-span-1 rounded-2xl border border-border bg-card/25 p-4 space-y-6 sticky top-24">
          <div className="flex items-center justify-between border-b border-border/50 pb-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
              Filter Board
            </h2>
            <button
              onClick={resetFilters}
              className="text-[10px] font-black uppercase text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {/* Movie Selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Select Movie</label>
            <select
              value={selectedMovieId}
              onChange={(e) => setMovieId(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-secondary/50 px-2.5 text-xs font-bold text-foreground outline-none cursor-pointer focus:border-primary/50"
            >
              <option value="all" className="bg-card">All Movies</option>
              {cityMovies.map((m) => (
                <option key={m.id} value={m.id} className="bg-card">{m.title}</option>
              ))}
            </select>
          </div>

          {/* Theatre Selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Cinema Hall</label>
            <select
              value={selectedTheatreId}
              onChange={(e) => setTheatreId(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-secondary/50 px-2.5 text-xs font-bold text-foreground outline-none cursor-pointer focus:border-primary/50"
            >
              <option value="all" className="bg-card">All Theatres</option>
              {cityTheatres.map((t) => (
                <option key={t.id} value={t.id} className="bg-card">{t.name}</option>
              ))}
            </select>
          </div>

          {/* Show Timing */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Show Slot</label>
            <select
              value={selectedTimeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-secondary/50 px-2.5 text-xs font-bold text-foreground outline-none cursor-pointer focus:border-primary/50"
            >
              <option value="any" className="bg-card">Any Time</option>
              <option value="afternoon" className="bg-card">Afternoon (12PM - 4PM)</option>
              <option value="evening" className="bg-card">Evening (4PM - 8PM)</option>
              <option value="night" className="bg-card">Night (8PM - Midnight)</option>
            </select>
          </div>

          {/* Price Ceiling */}
          <div className="space-y-2.5">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
              <span className="text-muted-foreground">Max Ticket Cost</span>
              <span className="text-primary font-black">₹{selectedPriceMax}</span>
            </div>
            <input
              type="range"
              min="100"
              max="1500"
              step="50"
              value={selectedPriceMax}
              onChange={(e) => setPriceMax(parseInt(e.target.value))}
              className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
            />
          </div>
        </aside>

        {/* Right Side: Listings and Sort Controls */}
        <section className="lg:col-span-3 space-y-6">
          {/* Sorting Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-3">
            <span className="text-xs font-bold text-muted-foreground">
              Showing <span className="text-foreground font-black">{filteredListings.length}</span> active tickets
            </span>

            {/* Sort Buttons */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase text-muted-foreground tracking-wider mr-1">Sort:</span>
              <button
                onClick={() => setSortBy("latest")}
                className={`rounded-lg py-1.5 px-3 text-[10px] font-black uppercase tracking-wider border transition-all ${
                  sortBy === "latest" 
                    ? "bg-primary text-primary-foreground border-primary shadow-md" 
                    : "bg-secondary/40 text-foreground border-border hover:border-primary/30"
                }`}
              >
                Latest
              </button>
              <button
                onClick={() => setSortBy("discount")}
                className={`rounded-lg py-1.5 px-3 text-[10px] font-black uppercase tracking-wider border transition-all ${
                  sortBy === "discount" 
                    ? "bg-primary text-primary-foreground border-primary shadow-md" 
                    : "bg-secondary/40 text-foreground border-border hover:border-primary/30"
                }`}
              >
                % Discount
              </button>
              <button
                onClick={() => setSortBy("showtime")}
                className={`rounded-lg py-1.5 px-3 text-[10px] font-black uppercase tracking-wider border transition-all ${
                  sortBy === "showtime" 
                    ? "bg-primary text-primary-foreground border-primary shadow-md" 
                    : "bg-secondary/40 text-foreground border-border hover:border-primary/30"
                }`}
              >
                Showtime
              </button>
              <button
                onClick={() => setSortBy("price")}
                className={`rounded-lg py-1.5 px-3 text-[10px] font-black uppercase tracking-wider border transition-all ${
                  sortBy === "price" 
                    ? "bg-primary text-primary-foreground border-primary shadow-md" 
                    : "bg-secondary/40 text-foreground border-border hover:border-primary/30"
                }`}
              >
                Price
              </button>
            </div>
          </div>

          {/* Grid Layout of Listings */}
          {filteredListings.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card/10 py-24 text-center">
              <Info className="mx-auto h-10 w-10 text-muted-foreground animate-pulse" />
              <h3 className="mt-4 text-sm font-black text-foreground">No ticket listings match filters</h3>
              <p className="mt-1 text-xs text-muted-foreground">Try resetting filters or changing the search query.</p>
              <button
                onClick={resetFilters}
                className="mt-5 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground font-black text-xs px-4 uppercase tracking-wider"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  )
}

export default function BrowseListings() {
  return (
    <Suspense fallback={
      <div className="py-24 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto"></div>
        <p className="text-xs text-muted-foreground mt-4">Loading resales board...</p>
      </div>
    }>
      <BrowseListingsContent />
    </Suspense>
  )
}
