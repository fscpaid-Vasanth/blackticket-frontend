import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "../components/layout/Header";
import MobileNav from "../components/layout/MobileNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BlackTicket – Last-Minute Movie Resale Marketplace",
  description: "Securely resell movie tickets and buy authenticated last-minute resales at deep discounts in Bengaluru and Chennai.",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#060608",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground select-none">
        {/* Top Header */}
        <Header />
        
        {/* Main Content Area */}
        <main className="flex flex-col flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
          {children}
        </main>
        
        {/* Bottom PWA mobile navigation bar */}
        <MobileNav />
      </body>
    </html>
  );
}
