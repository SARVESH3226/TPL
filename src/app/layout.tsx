import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "../app/globals.css"; // Correct path to loaded css
import { AuctionProvider } from "@/context/AuctionContext";
import { CanvasParticles } from "@/components/CanvasParticles";
import { LaserBeams } from "@/components/LaserBeams";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "TURF TITANS AUCTION 2026 | Legends Are Not Chosen. They Are Bid For.",
  description: "A premium, CRED-inspired, real-time player auction arena for Turf Titans Cricket 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.className} antialiased bg-[#020204] text-white min-h-screen relative overflow-x-hidden scanlines`}>
        <AuctionProvider>
          {/* Immersive background particles */}
          <CanvasParticles />
          
          {/* Sweeping stadium lights */}
          <LaserBeams />
          
          {/* Main content layer */}
          <div className="relative z-10 min-h-screen flex flex-col">
            {children}
          </div>
        </AuctionProvider>
      </body>
    </html>
  );
}
