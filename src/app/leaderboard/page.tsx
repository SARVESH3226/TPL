"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuction } from "@/context/AuctionContext";

export default function LeaderboardPage() {
  const { state } = useAuction();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Compute stats for each team
  const stats = state.teams.map((team) => {
    const rosterPlayers = state.players.filter((p) => team.players.includes(p.id));
    const squadCount = rosterPlayers.length;
    
    // Purchase prices
    const prices = rosterPlayers.map((p) => p.soldPrice || 0);
    const highestPurchase = prices.length > 0 ? Math.max(...prices) : 0;
    
    const totalSpent = prices.reduce((acc, curr) => acc + curr, 0);
    const avgPurchase = prices.length > 0 ? Math.round(totalSpent / prices.length) : 0;
    const teamValue = totalSpent;

    return {
      ...team,
      squadCount,
      highestPurchase,
      avgPurchase,
      teamValue,
      rosterPlayers
    };
  });

  if (!mounted) {
    return <div className="p-8 text-center text-neutral-400">Loading Leaderboards...</div>;
  }

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full space-y-6 select-none">
      
      {/* Leaderboard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-b border-white/5 pb-4 gap-4">
        <div>
          <Link href="/" className="text-xs text-neutral-400 hover:text-white transition-colors uppercase tracking-widest font-mono">&larr; Return to Lobby</Link>
          <h1 className="text-2xl md:text-4xl font-black tracking-wider uppercase mt-1 text-transparent bg-clip-text bg-gradient-to-r from-gold via-white to-gold-dark text-glow-gold">
            ARENA LEADERBOARDS
          </h1>
        </div>

        <div className="flex gap-4">
          <Link href="/viewer" className="px-4 py-2 border border-white/10 hover:border-white/30 text-white rounded-lg text-xs font-mono uppercase tracking-widest transition-all">
            Live Arena view
          </Link>
        </div>
      </div>

      {/* Grid of Team HUD stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {stats.map((team) => {
          const isAppaVaranda = team.id === "cyber-titans";
          const teamAccentColor = isAppaVaranda ? "text-cyber-cyan" : "text-gold-light";
          const teamBorderColor = isAppaVaranda ? "border-cyber-blue/20 shadow-neon-blue" : "border-gold/20 shadow-neon-gold";

          return (
            <div 
              key={team.id}
              className={`bg-glass border rounded-3xl p-6 md:p-8 space-y-6 transition-all hover:scale-[1.01] ${teamBorderColor}`}
            >
              {/* Team Name */}
              <div className="border-b border-white/5 pb-4">
                <h2 className={`text-2xl md:text-3xl font-black tracking-wider uppercase ${teamAccentColor}`}>
                  {team.name}
                </h2>
                <p className="text-xs text-neutral-400 font-mono mt-1">Captain: {team.captain}</p>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/40 border border-white/5 rounded-xl p-4">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Purse Remaining</span>
                  <span className="block text-2xl font-black text-white mt-1">₹{team.purse}</span>
                </div>
                
                <div className="bg-black/40 border border-white/5 rounded-xl p-4">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Total Squad Size</span>
                  <span className="block text-2xl font-black text-white mt-1">{team.players.length + 1} <span className="text-xs text-neutral-400 font-normal">/ 8</span></span>
                </div>

                <div className="bg-black/40 border border-white/5 rounded-xl p-4">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Highest Purchase</span>
                  <span className="block text-2xl font-black text-gold mt-1">₹{team.highestPurchase}</span>
                </div>

                <div className="bg-black/40 border border-white/5 rounded-xl p-4">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Average Purchase</span>
                  <span className="block text-2xl font-black text-white mt-1">₹{team.avgPurchase}</span>
                </div>

                <div className="bg-black/40 border border-white/5 rounded-xl p-4 col-span-2 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Total Squad Value</span>
                    <span className="block text-3xl font-black text-white mt-0.5">₹{team.teamValue}</span>
                  </div>
                  <span className="text-3xl">💹</span>
                </div>
              </div>

              {/* Squad members detail list */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Roster Details</h3>
                <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                  {/* Bought Players */}
                  {team.rosterPlayers.map((player) => (
                    <div 
                      key={player.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-black/35 border border-white/5 text-xs hover:border-white/10 transition-colors"
                    >
                      <span className="text-neutral-300 font-medium">{player.avatar} {player.name}</span>
                      <span className="text-gold font-bold font-mono">₹{player.soldPrice}</span>
                    </div>
                  ))}

                  {team.rosterPlayers.length === 0 && (
                    <p className="text-[11px] text-neutral-500 text-center font-mono py-4">Roster empty - waiting for bids</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Roster pool list: All Players History */}
      <div className="bg-glass border border-white/5 rounded-3xl p-6 md:p-8 space-y-4">
        <h2 className="text-xl font-bold uppercase tracking-wider text-neutral-400">
          Global Player Auction History
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.players.map((player) => {
            const bidderTeam = state.teams.find((t) => t.id === player.soldTo);

            return (
              <div 
                key={player.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border bg-black/40 ${
                  player.status === "sold" 
                    ? "border-green-500/20" 
                    : player.status === "unsold" && player.soldTo
                    ? "border-red-500/20"
                    : "border-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{player.avatar}</span>
                  <div>
                    <h4 className="text-xs font-bold text-white">{player.name}</h4>
                    <p className="text-[9px] text-neutral-400 font-mono">{player.role} | OVR {player.rating}</p>
                  </div>
                </div>

                <div className="text-right">
                  {player.status === "sold" ? (
                    <div>
                      <span className="block text-xs font-bold text-gold font-mono">₹{player.soldPrice}</span>
                      <span className={`text-[8px] font-mono uppercase font-black tracking-wider ${
                        player.soldTo === "cyber-titans" ? "text-cyber-cyan" : "text-gold-light"
                      }`}>
                        {bidderTeam?.name.split(" ")[0]}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider">
                      Unsold
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
