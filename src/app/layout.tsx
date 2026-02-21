import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Market Analysis - Real-time Trading Intelligence",
  description: "Professional AI-powered market analysis platform with real-time prices, smart calculators, and intelligent trading signals for forex, crypto, and commodities.",
  keywords: ["AI Trading", "Market Analysis", "Forex", "Crypto", "Bitcoin", "Gold", "Trading Signals", "Technical Analysis", "Real-time Prices"],
  authors: [{ name: "AI Market Analysis Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "AI Market Analysis",
    description: "Real-time Trading Intelligence with AI-powered signals",
    url: "https://ai-market-analysis.com",
    siteName: "AI Market Analysis",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Market Analysis",
    description: "Real-time Trading Intelligence with AI-powered signals",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-white`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
