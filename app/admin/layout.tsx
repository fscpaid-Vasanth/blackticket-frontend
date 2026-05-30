"use client"

import React, { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "../../lib/store/authStore"
import Sidebar from "../../components/layout/Sidebar"
import { ShieldAlert, Loader2 } from "lucide-react"

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter()
  const { user } = useAuthStore()

  // Guard: if user is not admin, deny access
  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    if (user.role !== "admin") {
      router.push("/")
    }
  }, [user, router])

  if (!user || user.role !== "admin") {
    return (
      <div className="py-24 text-center space-y-4">
        <Loader2 className="mx-auto h-8 w-8 text-accent animate-spin" />
        <h2 className="text-lg font-black text-foreground">Shield Guards Active</h2>
        <p className="text-xs text-muted-foreground">Verifying administrator credentials...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-stretch w-full min-h-[calc(100vh-6rem)]">
      {/* Admin navigation sidebar */}
      <Sidebar />
      
      {/* Active Panel Viewport */}
      <div className="flex-1 rounded-3xl border border-border/80 bg-card/10 p-6 min-h-[500px]">
        {children}
      </div>
    </div>
  )
}
