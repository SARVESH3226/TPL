"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuction } from "@/context/AuctionContext";
import { useSound } from "@/hooks/useSound";
import { PlayerCard } from "@/components/PlayerCard";
import { SoldOverlay } from "@/components/SoldOverlay";

export default function ViewerPage() {
  const { state } = useAuction();
  const { playTickSound } = useSound();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const activePlayer = state.players.find((p) => p.id === state.activePlayerId);
  const activeBidder = state.teams.find((t) => t.id === state.currentBidderId);

  // Sound triggers
  useEffect(() => {
    if (state.isTimerRunning && state.timer > 0 && activePlayer) {
      const isHighAlert = state.timer <= 3;
      playTickSound(isHighAlert);
    }
  }, [state.timer, state.isTimerRunning, activePlayer, playTickSound]);

  const [dismissedSold, setDismissedSold] = useState(false);

  useEffect(() => {
    if (state.status === "bidding") {
      setDismissedSold(false);
    }
    if (state.status === "sold") {
      const timer = setTimeout(() => {
        setDismissedSold(true);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [state.status, state.activePlayerId]);

  if (!mounted) {
    return <div className="p-8 text-center text-neutral-400">Loading Live Feed...</div>;
  }

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full space-y-6 select-none">
      
      {/* Immersive Spectator Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-b border-white/5 pb-4 gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div>
            <Link href="/" className="text-xs text-neutral-400 hover:text-white transition-colors uppercase tracking-widest font-mono">&larr; Return to Lobby</Link>
            <h1 className="text-2xl md:text-4xl font-black tracking-widest uppercase mt-1 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 text-glow-blue animate-pulse">
              LIVE SPECTATOR ARENA
            </h1>
          </div>
          <div>
            {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? (
              <span className="inline-block text-[9px] bg-green-500/10 border border-green-500/30 text-green-400 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                ● Cloud Sync Active
              </span>
            ) : (
              <span className="inline-block text-[9px] bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded font-mono font-bold animate-pulse uppercase tracking-wider">
                ▲ Offline Sync (Firebase configuration needed for multi-laptop sync)
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <Link href="/leaderboard" className="px-4 py-2 border border-white/10 hover:border-white/30 text-white rounded-lg text-xs font-mono uppercase tracking-widest transition-all">
            Leaderboard
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Live Scoreboards */}
        <div className="space-y-6">
          
          {/* Teams Status HUD */}
          <div className="grid grid-cols-1 gap-4">
            {state.teams.map((team) => {
              const isAppaVaranda = team.id === "cyber-titans";
              const squadSize = team.players.length + 1; // total count including Captain
              const percentPurse = (team.purse / 100000) * 100;

              return (
                <div 
                  key={team.id}
                  className={`bg-glass border rounded-2xl p-5 space-y-4 transition-all hover:scale-[1.01] ${
                    isAppaVaranda ? "border-cyber-blue/20 hover:shadow-neon-blue" : "border-gold/20 hover:shadow-neon-gold"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className={`text-lg font-black tracking-wider ${isAppaVaranda ? "text-cyber-cyan text-glow-cyan" : "text-gold-light text-glow-gold"}`}>
                        {team.name}
                      </h3>
                      <p className="text-[10px] text-neutral-400 font-mono">Captain: {team.captain}</p>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-2xl font-black text-white font-mono">₹{team.purse}</span>
                      <p className="text-[9px] text-neutral-500 uppercase tracking-widest font-mono">Purse</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
                      <span>Roster: {squadSize} / 8</span>
                      <span>Budget Remaining</span>
                    </div>
                    <div className="w-full bg-neutral-900 rounded-full h-1.5 overflow-hidden border border-white/5">
                      <div 
                        className={`h-full transition-all duration-500 ${isAppaVaranda ? "bg-cyber-blue" : "bg-gold"}`}
                        style={{ width: `${percentPurse}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Roster Quick-View */}
          <div className="bg-glass border border-white/5 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 border-b border-white/5 pb-2">
              Team Roster Breakdown
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              {state.teams.map((team) => {
                const isAppa = team.id === "cyber-titans";
                const activeBgClass = isAppa 
                  ? "bg-cyber-blue/10 border-cyber-cyan/30 text-cyber-cyan shadow-[0_0_8px_rgba(0,242,254,0.15)]" 
                  : "bg-gold/10 border-gold/30 text-gold shadow-[0_0_8px_rgba(212,175,55,0.15)]";
                const activeDotClass = isAppa ? "bg-cyber-cyan" : "bg-gold";
                const activeTextClass = isAppa ? "text-cyber-cyan font-black" : "text-gold-light font-black";
                const capName = team.captain.split(" ").pop() || team.captain;

                return (
                  <div key={team.id} className="space-y-2">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider truncate">
                      {team.name.split(" ")[0]}
                    </h4>
                    <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                      {/* Captain (Pre-assigned) */}
                      <div className="text-[10px] p-1.5 rounded bg-white/5 text-white font-mono flex justify-between items-center border border-white/5">
                        <span className="truncate font-bold">👑 {capName}</span>
                        <span className="text-neutral-500 text-[8px] uppercase font-bold tracking-wider">Captain</span>
                      </div>

                      {/* Bought Players */}
                      {team.players.map((pid) => {
                        const p = state.players.find((pl) => pl.id === pid);
                        const pName = p?.name.split(" ").pop() || p?.name;
                        return (
                          <div key={pid} className="text-[10px] p-1.5 rounded bg-black/30 text-neutral-400 font-mono flex justify-between items-center border border-white/5">
                            <span className="truncate">{p?.avatar} {pName}</span>
                            <span className="text-gold font-bold">₹{p?.soldPrice}</span>
                          </div>
                        );
                      })}

                      {/* Active Bidder Player (Pending) */}
                      {state.status === "bidding" && state.currentBidderId === team.id && activePlayer && (
                        <div className={`text-[10px] p-1.5 rounded font-mono flex justify-between items-center border animate-pulse ${activeBgClass}`}>
                          <span className="truncate flex items-center gap-1 font-bold">
                            <span className="relative flex h-1.5 w-1.5 mr-0.5">
                              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${activeDotClass}`}></span>
                              <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${activeDotClass}`}></span>
                            </span>
                            {activePlayer.avatar} {activePlayer.name.split(" ").pop() || activePlayer.name}
                          </span>
                          <span className={activeTextClass}>₹{state.currentBid}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Large Cinematic Screen */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-glass border border-white/5 rounded-3xl p-6 md:p-8 space-y-6 flex flex-col items-center justify-center min-h-[500px]">
            {activePlayer && state.status === "bidding" ? (
              <div className="flex flex-col items-center space-y-6 w-full">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyber-cyan animate-pulse">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyber-cyan animate-ping" />
                  LIVE MATCH BROADCAST
                </div>
                
                <PlayerCard
                  player={activePlayer}
                  currentBid={state.currentBid}
                  currentBidderName={activeBidder ? activeBidder.name : null}
                  timer={state.timer}
                />
              </div>
            ) : (
              <div className="text-center space-y-4 py-20">
                <span className="text-6xl block animate-bounce">🎬</span>
                <p className="text-neutral-400 text-sm font-mono uppercase tracking-widest">
                  STATION LOBBY - STANDBY
                </p>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  Wait for the admin to select and click &quot;START FIRST BID&quot; to begin!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confetti sold modal overlay */}
      {state.status === "sold" && !dismissedSold && (
        <SoldOverlay
          player={state.players.find((p) => p.id === state.activePlayerId) || null}
          team={state.teams.find((t) => t.id === state.currentBidderId) || null}
          onClose={() => setDismissedSold(true)}
          isAdmin={false}
        />
      )}
    </div>
  );
}
