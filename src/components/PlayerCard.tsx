"use client";

import React from "react";
import { Player } from "@/context/AuctionContext";

interface PlayerCardProps {
  player: Player;
  currentBid: number;
  currentBidderName: string | null;
  timer: number;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  currentBid,
  currentBidderName,
  timer,
}) => {
  const isHighAlert = timer <= 3;

  // Color mappings based on role
  const roleColors = {
    "Batsman": "border-gold/30 text-gold bg-gold/5",
    "Bowler": "border-cyber-blue/30 text-cyber-blue bg-cyber-blue/5",
    "All-Rounder": "border-purple-500/30 text-purple-400 bg-purple-500/5",
    "Wicketkeeper": "border-green-500/30 text-green-400 bg-green-500/5",
  };

  return (
    <div className="w-full max-w-2xl bg-glass border border-white/5 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-premium-glass hover:border-white/10 transition-all duration-500">
      {/* Background card accent glow */}
      <div className="absolute top-[-20%] right-[-20%] w-[300px] h-[300px] bg-cyber-blue/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-20%] w-[300px] h-[300px] bg-gold/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="flex flex-col md:flex-row gap-8 items-center relative z-10">
        {/* Avatar & Overall Rating */}
        <div className="relative flex-shrink-0">
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-gradient-to-br from-neutral-800 to-neutral-900 border border-white/10 flex items-center justify-center text-6xl md:text-7xl shadow-inner relative group-hover:scale-105 transition-transform duration-300">
            {player.avatar}
            
            {/* Scanline overlay inside avatar */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none rounded-2xl" />
          </div>

          {/* OVR Rating Badge */}
          <div className="absolute -top-3 -left-3 bg-gold-gradient text-black font-black px-2.5 py-1 rounded-lg text-xs md:text-sm shadow-lg border border-gold/30 flex flex-col items-center">
            <span className="text-[9px] uppercase tracking-wider font-bold opacity-70">OVR</span>
            <span>{player.rating}</span>
          </div>
        </div>

        {/* Player Profile Details */}
        <div className="flex-1 text-center md:text-left space-y-4 w-full">
          <div>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-mono border ${roleColors[player.role] || "border-white/20"}`}>
              {player.role.toUpperCase()}
            </span>
            <h2 className="text-3xl md:text-4xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-100 to-neutral-400 mt-2">
              {player.name}
            </h2>
          </div>

          {/* Coder stats grid */}
          <div className="grid grid-cols-3 gap-3 bg-black/40 rounded-xl p-3 border border-white/5">
            <div className="text-center">
              <span className="block text-[10px] text-neutral-500 uppercase font-mono">{player.stats.stat1.label}</span>
              <span className="text-xs md:text-sm font-bold text-white mt-1 block">{player.stats.stat1.value}</span>
            </div>
            <div className="text-center border-x border-white/5">
              <span className="block text-[10px] text-neutral-500 uppercase font-mono">{player.stats.stat2.label}</span>
              <span className="text-xs md:text-sm font-bold text-white mt-1 block">{player.stats.stat2.value}</span>
            </div>
            <div className="text-center">
              <span className="block text-[10px] text-neutral-500 uppercase font-mono">{player.stats.stat3.label}</span>
              <span className="text-xs md:text-sm font-bold text-white mt-1 block">{player.stats.stat3.value}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Bidding Block */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/5 relative z-10">
        
        {/* Left Side: Current Bid Stats */}
        <div className="bg-black/50 rounded-2xl p-4 border border-white/5 flex flex-col justify-center text-center md:text-left">
          <span className="text-xs text-neutral-400 uppercase tracking-widest font-mono">Current Bid</span>
          
          <div className="flex items-center justify-center md:justify-start gap-2 mt-1">
            <span className="text-2xl font-bold text-gold">₹</span>
            <span className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gold-light to-gold text-glow-gold">
              {currentBid === 0 ? player.stats.rating * 10 : currentBid}
            </span>
          </div>

          <p className="text-xs text-neutral-400 mt-2 truncate">
            Leader: <span className="font-bold text-white">{currentBidderName || "No Bids Placed Yet (Starts at ₹100)"}</span>
          </p>
        </div>

        {/* Right Side: Countdown Timer */}
        <div className={`rounded-2xl p-4 border flex flex-col items-center justify-center transition-colors duration-300 ${
          isHighAlert 
            ? "bg-red-500/10 border-red-500/30 text-red-500" 
            : "bg-cyber-blue/5 border-cyber-blue/20 text-cyber-cyan"
        }`}>
          <span className="text-xs uppercase tracking-widest font-mono text-neutral-400">Time Remaining</span>
          
          <div className="flex items-center gap-3 mt-2">
            {/* Alarm bell indicator on final warnings */}
            {isHighAlert && (
              <span className="animate-bounce text-xl">⚠️</span>
            )}
            
            {/* Huge Timer Value */}
            <span className={`text-5xl md:text-6xl font-black font-mono tracking-tighter ${
              isHighAlert ? "text-red-500 text-glow-red animate-pulse" : "text-cyber-cyan text-glow-cyan"
            }`}>
              {timer.toString().padStart(2, "0")}
            </span>
            <span className="text-lg opacity-50 font-mono">sec</span>
          </div>
        </div>
      </div>
    </div>
  );
};
