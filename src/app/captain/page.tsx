"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuction } from "@/context/AuctionContext";
import { useSound } from "@/hooks/useSound";
import { PlayerCard } from "@/components/PlayerCard";
import { SoldOverlay } from "@/components/SoldOverlay";

function CaptainDashboardContent() {
  const searchParams = useSearchParams();
  const teamParam = searchParams.get("team");

  const { state, placeBid } = useAuction();
  const { playBidSound, playTickSound } = useSound();

  const [mounted, setMounted] = useState(false);
  // Selected Team ID state
  const [teamId, setTeamId] = useState<string | null>(teamParam);
  // Bid Increment Selection state (scaled up for 100k budget)
  const [increment, setIncrement] = useState<number>(500);
  const [dismissedSold, setDismissedSold] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-sync search parameter changes to state
  useEffect(() => {
    if (teamParam) {
      setTeamId(teamParam);
    }
  }, [teamParam]);

  const team = state.teams.find((t) => t.id === teamId);
  const activePlayer = state.players.find((p) => p.id === state.activePlayerId);
  const isHighestBidder = state.currentBidderId === teamId;

  // React to ticks
  useEffect(() => {
    if (state.isTimerRunning && state.timer > 0 && activePlayer) {
      const isHighAlert = state.timer <= 3;
      playTickSound(isHighAlert);
    }
  }, [state.timer, state.isTimerRunning, activePlayer, playTickSound]);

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

  // Handle bid
  const handleBidClick = () => {
    if (!teamId) return;
    const success = placeBid(teamId, increment);
    if (success) {
      playBidSound();
    }
  };

  if (!mounted) {
    return <div className="p-8 text-center text-neutral-400">Loading Captain Dashboard...</div>;
  }

  // If no team is selected, show portal selector
  if (!teamId || !team) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="bg-glass border border-white/5 rounded-3xl p-8 max-w-md w-full text-center space-y-6">
          <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gold-light to-gold">
            SELECT YOUR TEAM
          </h2>
          <p className="text-neutral-400 text-sm">
            Please authorize as one of the following captains to access your bidding interface.
          </p>

          <div className="space-y-4">
            {state.teams.map((t) => (
              <button
                key={t.id}
                onClick={() => setTeamId(t.id)}
                className="w-full py-4 rounded-xl border border-white/10 bg-black/40 hover:bg-white/5 hover:border-white/30 text-white font-bold transition-all text-sm uppercase tracking-wider block"
              >
                {t.name} <span className="block text-[10px] text-neutral-400 font-normal mt-0.5">Captain: {t.captain}</span>
              </button>
            ))}
          </div>

          <Link
            href="/"
            className="block text-xs text-neutral-500 hover:text-white transition-colors pt-4 font-mono uppercase tracking-wider"
          >
            &larr; Return to Lobby
          </Link>
        </div>
      </div>
    );
  }

  const isAppaVaranda = team.id === "cyber-titans";
  const accentColorClass = isAppaVaranda ? "text-cyber-cyan text-glow-cyan" : "text-gold-light text-glow-gold";
  const borderGlowClass = isAppaVaranda ? "hover:shadow-neon-blue border-cyber-blue/30" : "hover:shadow-neon-gold border-gold/30";

  // Calculate stats
  const squadSize = team.players.length + 1; // total count including Captain
  const percentPurse = (team.purse / 100000) * 100;
  const percentSquad = (squadSize / 8) * 100;

  // Retrieve bought players object list
  const rosterPlayers = state.players.filter((p) => team.players.includes(p.id));

  // Determine bid constraints
  const bidAmount = state.currentBid === 0 ? 1000 : state.currentBid + increment;
  const isSquadFull = team.players.length >= 7; // Cannot buy more than 7 players
  const isBudgetInsufficient = team.purse < bidAmount;
  const canPlaceBid = state.status === "bidding" && activePlayer && !isHighestBidder && !isSquadFull && !isBudgetInsufficient;

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full space-y-6 select-none">
      
      {/* Top Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-b border-white/5 pb-4 gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div>
            <button 
              onClick={() => setTeamId(null)} 
              className="text-xs text-neutral-400 hover:text-white transition-colors uppercase tracking-widest font-mono"
            >
              &larr; Switch Captain Portal
            </button>
            <h1 className={`text-2xl md:text-4xl font-black tracking-wider uppercase mt-1 ${accentColorClass}`}>
              {team.name} <span className="text-white text-sm font-normal normal-case">| Bidding Console</span>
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
          <Link href="/viewer" className="px-4 py-2 border border-white/10 hover:border-white/30 text-white rounded-lg text-xs font-mono uppercase tracking-widest transition-all">
            Spectate Mode
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Captain HUD Stats */}
        <div className="space-y-6">
          <div className={`bg-glass border rounded-3xl p-6 space-y-6 transition-all ${borderGlowClass}`}>
            
            {/* Captain Summary */}
            <div className="text-center pb-4 border-b border-white/5">
              <span className="text-4xl block">🏏</span>
              <h2 className="text-xl font-bold mt-2">{team.captain}</h2>
              <p className="text-xs text-neutral-400 font-mono mt-0.5">TEAM LEADER</p>
            </div>

            {/* Purse Limit Tracker */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-neutral-400 uppercase">PURSE REMAINING</span>
                <span className="text-white font-bold">₹{team.purse} / 100,000 Coins</span>
              </div>
              <div className="w-full bg-neutral-900 rounded-full h-2.5 overflow-hidden border border-white/5">
                <div 
                  className={`h-full transition-all duration-500 ${isAppaVaranda ? "bg-cyber-blue" : "bg-gold"}`}
                  style={{ width: `${percentPurse}%` }}
                />
              </div>
            </div>

            {/* Squad Size Tracker */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-neutral-400 uppercase">SQUAD COUNT</span>
                <span className="text-white font-bold">{squadSize} / 8 Players</span>
              </div>
              <div className="w-full bg-neutral-900 rounded-full h-2.5 overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-purple-500 transition-all duration-500"
                  style={{ width: `${percentSquad}%` }}
                />
              </div>
              <p className="text-[10px] text-neutral-500 leading-normal italic">
                * You need to buy 7 players in the auction to complete your squad of 8 (including Captain).
              </p>
            </div>
          </div>

          {/* Current Roster Squad List */}
          <div className="bg-glass border border-white/5 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 border-b border-white/5 pb-2">
              Your Roster Squad ({squadSize}/8)
            </h3>
            
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-2">
              {/* Captain Row (Pre-Assigned) */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 text-xs">
                <div className="flex items-center gap-2">
                  <span>👑</span>
                  <div>
                    <h4 className="font-bold text-white">{team.captain}</h4>
                    <p className="text-[9px] text-neutral-400">Team Captain (Pre-assigned)</p>
                  </div>
                </div>
                <span className="text-neutral-400 font-mono">-</span>
              </div>
              {rosterPlayers.map((player) => (
                <div 
                  key={player.id} 
                  className="flex items-center justify-between p-2.5 rounded-lg bg-black/30 border border-white/5 text-xs hover:border-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>{player.avatar}</span>
                    <div>
                      <h4 className="font-bold text-white">{player.name}</h4>
                      <p className="text-[9px] text-neutral-400">{player.role}</p>
                    </div>
                  </div>
                  <span className="text-gold font-bold font-mono">₹{player.soldPrice}</span>
                </div>
              ))}

              {/* Active Bidder Player (Pending) */}
              {state.status === "bidding" && state.currentBidderId === team.id && activePlayer && (
                <div className={`flex items-center justify-between p-2.5 rounded-lg border text-xs animate-pulse ${
                  isAppaVaranda 
                    ? "bg-cyber-blue/10 border-cyber-cyan/30 text-cyber-cyan shadow-[0_0_8px_rgba(0,242,254,0.15)]" 
                    : "bg-gold/10 border-gold/30 text-gold shadow-[0_0_8px_rgba(212,175,55,0.15)]"
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        isAppaVaranda ? "bg-cyber-cyan" : "bg-gold"
                      }`}></span>
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${
                        isAppaVaranda ? "bg-cyber-cyan" : "bg-gold"
                      }`}></span>
                    </span>
                    <span>{activePlayer.avatar}</span>
                    <div>
                      <h4 className="font-bold text-white">{activePlayer.name}</h4>
                      <p className="text-[9px] text-neutral-400">Current Highest Bid</p>
                    </div>
                  </div>
                  <span className="font-bold font-mono">₹{state.currentBid}</span>
                </div>
              )}

              {rosterPlayers.length === 0 && !(state.status === "bidding" && state.currentBidderId === team.id && activePlayer) && (
                <p className="text-xs text-neutral-500 text-center py-6 italic font-mono">
                  No players purchased yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Center & Right Column: Interactive Bidding Console */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-glass border border-white/5 rounded-3xl p-6 md:p-8 space-y-6">
            <h2 className="text-lg font-bold tracking-wider uppercase border-b border-white/5 pb-2 text-neutral-400">
              Live Bidding Ring
            </h2>

            {activePlayer && state.status === "bidding" ? (
              <div className="flex flex-col items-center space-y-6 w-full">
                
                {/* Visual player representation */}
                <PlayerCard
                  player={activePlayer}
                  currentBid={state.currentBid}
                  currentBidderName={
                    state.currentBidderId
                      ? state.teams.find((t) => t.id === state.currentBidderId)?.name || null
                      : null
                  }
                  timer={state.timer}
                />

                {/* Bidding Controls Panel */}
                <div className="w-full space-y-4">
                  {/* Select bid increment */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-neutral-400 font-mono uppercase tracking-wider">Select Bid Increment</span>
                    <span className="text-xs font-mono text-gold font-bold">Next Bid: ₹{bidAmount}</span>
                  </div>

                  <div className="grid grid-cols-4 gap-2.5">
                    {[500, 1000, 2500, 5000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setIncrement(amt)}
                        className={`py-3.5 rounded-xl text-sm font-black transition-all border ${
                          increment === amt
                            ? "bg-gold text-black border-gold shadow-neon-gold scale-[1.03]"
                            : "bg-black/50 text-white border-white/10 hover:border-white/30"
                        }`}
                      >
                        +{amt}
                      </button>
                    ))}
                  </div>

                  {/* Ultimate Bid Action Button */}
                  <button
                    disabled={!canPlaceBid}
                    onClick={handleBidClick}
                    className={`w-full py-4.5 rounded-2xl text-base font-black uppercase tracking-widest transition-all ${
                      isHighestBidder
                        ? "bg-green-500/10 border border-green-500/30 text-green-400 cursor-not-allowed"
                        : isSquadFull
                        ? "bg-red-500/10 border border-red-500/30 text-red-400 cursor-not-allowed"
                        : isBudgetInsufficient
                        ? "bg-red-500/10 border border-red-500/30 text-red-400 cursor-not-allowed"
                        : "btn-liquid-gold"
                    }`}
                  >
                    {isHighestBidder
                      ? "⚡ YOU ARE THE HIGHEST BIDDER!"
                      : isSquadFull
                      ? "🚫 SQUAD SIZE REACHED LIMIT (8)"
                      : isBudgetInsufficient
                      ? `🚫 INSUFFICIENT PURSE (NEED ₹${bidAmount})`
                      : `🚀 TRIGGER BID TO ₹${bidAmount}`}
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-24 text-center space-y-4">
                <span className="text-5xl block animate-pulse">🏟️</span>
                <p className="text-neutral-400 text-sm font-mono uppercase tracking-widest">
                  Lobby Mode - Standby
                </p>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  Wait for the admin to click &quot;START FIRST BID&quot; to begin the live auction!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confetti and cinematic announcements for ALL when someone gets SOLD */}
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

export default function CaptainDashboard() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-neutral-400">Loading Captain Portal...</div>}>
      <CaptainDashboardContent />
    </Suspense>
  );
}
