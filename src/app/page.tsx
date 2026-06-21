"use client";

import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useAuction } from "@/context/AuctionContext";

export default function LandingPage() {
  const { startAuction, state } = useAuction();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleStartAuction = () => {
    startAuction();
    alert("Auction Initialized! Player list shuffled and live timer is now ticking. Let the captains bid!");
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center select-none">
      {/* Cinematic Trophy Rendering */}
      <div className="relative mb-8 group animate-float-slow">
        {/* Glow behind trophy */}
        <div className="absolute inset-0 bg-gold/25 rounded-full blur-[60px] w-48 h-48 left-1/2 -translate-x-1/2 group-hover:bg-gold/45 transition-all duration-700" />
        
        {/* Premium Gold Vector Trophy SVG */}
        <svg 
          width="180" 
          height="180" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="url(#goldGradient)" 
          strokeWidth="1.2"
          className="mx-auto filter drop-shadow-[0_0_20px_rgba(212,175,55,0.6)] group-hover:scale-105 transition-transform duration-500"
        >
          <defs>
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffdf7a" />
              <stop offset="50%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#8c6a0c" />
            </linearGradient>
          </defs>
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 22h16" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 2a4 4 0 0 0-4 4v7c0 2.2 1.8 4 4 4s4-1.8 4-4V6a4 4 0 0 0-4-4Z" fill="rgba(212, 175, 55, 0.08)" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="9" r="1.5" stroke="url(#goldGradient)" />
        </svg>
      </div>

      {/* Hero Header */}
      <div className="max-w-4xl mx-auto space-y-4">
        <h1 className="text-4xl sm:text-6xl md:text-8xl font-black tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-b from-white via-neutral-200 to-neutral-500">
          TURF TITANS
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-gold-light via-gold to-gold-dark text-glow-gold">
            AUCTION 2026
          </span>
        </h1>
        
        <p className="text-cyber-cyan text-sm sm:text-lg font-semibold tracking-[0.25em] uppercase text-glow-cyan animate-pulse">
          &quot;Legends Are Not Chosen. They Are Bid For.&quot;
        </p>

        {/* Stats strip */}
        <div className="flex items-center justify-center gap-6 text-neutral-400 font-mono text-xs sm:text-sm pt-4">
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gold animate-ping" /> 14 PLAYERS</span>
          <span className="text-neutral-600">|</span>
          <span>2 CAPTAINS</span>
          <span className="text-neutral-600">|</span>
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-cyber-blue animate-ping" /> 1 CHAMPION</span>
        </div>
      </div>

      {/* Initialize Arena Action Button */}
      <div className="mt-8">
        <button
          onClick={handleStartAuction}
          className="px-10 py-4.5 rounded-full text-base font-black uppercase tracking-widest btn-liquid-gold text-black hover:scale-105 transition-all shadow-neon-gold"
        >
          {!mounted || state.status === "lobby" ? "🚀 START FIRST BID" : "🔄 RESET & START OVER"}
        </button>
      </div>

      {/* Role Selection Matrix */}
      <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 px-4">
        
        {/* Role 1: Cyber Titans */}
        <Link href="/captain?team=cyber-titans" className="group">
          <div className="bg-glass-blue border border-white/5 group-hover:border-cyber-blue/50 rounded-2xl p-6 h-full flex flex-col justify-between transition-all duration-300 transform group-hover:-translate-y-1 hover:shadow-neon-blue">
            <div>
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">🔥</div>
              <h3 className="text-lg font-bold text-white group-hover:text-cyber-cyan transition-colors">CYBER TITANS</h3>
              <p className="text-xs text-neutral-400 mt-2">Captain: SET SAJJAAD</p>
              <p className="text-xs text-neutral-500 mt-4 leading-relaxed">Place bids, manage squad budget, and build the ultimate coding team.</p>
            </div>
            <div className="mt-6 text-xs font-bold text-cyber-cyan tracking-wider uppercase group-hover:translate-x-1 transition-transform">
              ENTER SQUAD PORTAL &rarr;
            </div>
          </div>
        </Link>

        {/* Role 2: Silicon Spartans */}
        <Link href="/captain?team=silicon-spartans" className="group">
          <div className="bg-glass-gold border border-white/5 group-hover:border-gold/50 rounded-2xl p-6 h-full flex flex-col justify-between transition-all duration-300 transform group-hover:-translate-y-1 hover:shadow-neon-gold">
            <div>
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">⚡</div>
              <h3 className="text-lg font-bold text-white group-hover:text-gold-light transition-colors">SILICON SPARTANS</h3>
              <p className="text-xs text-neutral-400 mt-2">Captain: SOURCE CODE SOMESH</p>
              <p className="text-xs text-neutral-500 mt-4 leading-relaxed">Deduct coins, trigger bids, and out-strategize the opposition.</p>
            </div>
            <div className="mt-6 text-xs font-bold text-gold-light tracking-wider uppercase group-hover:translate-x-1 transition-transform">
              ENTER SQUAD PORTAL &rarr;
            </div>
          </div>
        </Link>

        {/* Role 3: Viewer Mode */}
        <Link href="/viewer" className="group">
          <div className="bg-glass border border-white/5 group-hover:border-white/30 rounded-2xl p-6 h-full flex flex-col justify-between transition-all duration-300 transform group-hover:-translate-y-1">
            <div>
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">👁️</div>
              <h3 className="text-lg font-bold text-white group-hover:text-neutral-200 transition-colors">LIVE SPECTATOR</h3>
              <p className="text-xs text-neutral-400 mt-2">Audience View (/viewer)</p>
              <p className="text-xs text-neutral-500 mt-4 leading-relaxed">Watch the live bids, sold sequences, and live leaderboards in real time.</p>
            </div>
            <div className="mt-6 text-xs font-bold text-white tracking-wider uppercase group-hover:translate-x-1 transition-transform">
              LAUNCH LIVESTREAM &rarr;
            </div>
          </div>
        </Link>
      </div>

      {/* Quick Access Leaderboard Link */}
      <div className="mt-12">
        <Link 
          href="/leaderboard"
          className="text-xs sm:text-sm text-neutral-400 hover:text-white transition-colors duration-300 border-b border-neutral-700 hover:border-white pb-1"
        >
          View Team Leaderboards & Purchase History &rarr;
        </Link>
      </div>
    </main>
  );
}
