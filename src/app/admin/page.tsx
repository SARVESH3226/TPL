"use client";

import React from "react";
import Link from "next/link";
import { useAuction } from "@/context/AuctionContext";
import { useSound } from "@/hooks/useSound";
import { PlayerCard } from "@/components/PlayerCard";
import { SoldOverlay } from "@/components/SoldOverlay";

export default function AdminPage() {
  const {
    state,
    startAuction,
    startNextBid,
    setActivePlayer,
    clearActivePlayer,
    startTimer,
    pauseTimer,
    resetTimer,
    confirmSold,
    confirmUnsold,
    resetAuction,
  } = useAuction();

  const { playTickSound, playSoldSound, playUnsoldSound } = useSound();

  const activePlayer = state.players.find((p) => p.id === state.activePlayerId);
  const activeBidder = state.teams.find((t) => t.id === state.currentBidderId);

  // Play ticks and sold sounds reactively for admin (if they are running it)
  React.useEffect(() => {
    if (state.isTimerRunning && state.timer > 0) {
      const isHighAlert = state.timer <= 3;
      playTickSound(isHighAlert);
    }
  }, [state.timer, state.isTimerRunning, playTickSound]);

  const handleSold = () => {
    playSoldSound();
    confirmSold();
  };

  const handleUnsold = () => {
    playUnsoldSound();
    confirmUnsold();
  };

  const [dismissedSold, setDismissedSold] = React.useState(false);
  const [dismissedUnsold, setDismissedUnsold] = React.useState(false);

  React.useEffect(() => {
    if (state.status === "bidding") {
      setDismissedSold(false);
      setDismissedUnsold(false);
    }
  }, [state.status, state.activePlayerId]);

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full space-y-6 select-none">
      
      {/* Cinematic header */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-b border-white/5 pb-4 gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div>
            <Link href="/" className="text-xs text-neutral-400 hover:text-white transition-colors uppercase tracking-widest font-mono">&larr; Main Menu</Link>
            <h1 className="text-2xl md:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">
              AUCTION DESK <span className="text-white text-base font-normal">| Control Suite</span>
            </h1>
          </div>
          <div>
            {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? (
              <span className="inline-block text-[9px] bg-green-500/10 border border-green-500/30 text-green-400 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                ● Cloud Sync Active
              </span>
            ) : (
              <span className="inline-block text-[9px] bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded font-mono font-bold animate-pulse uppercase tracking-wider">
                ▲ Local Multi-Tab Sync Only (Set Firebase in Netlify to connect other laptops)
              </span>
            )}
          </div>
        </div>

        {/* Global Reset */}
        <button
          onClick={resetAuction}
          className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white rounded-lg text-xs font-mono tracking-widest uppercase transition-all"
        >
          Factory Reset Auction
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Live Control Arena */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Player Status */}
          <div className="bg-glass border border-white/5 rounded-3xl p-6 space-y-6">
            <h2 className="text-lg font-bold tracking-wider uppercase border-b border-white/5 pb-2 text-neutral-400">
              Live Arena Monitor
            </h2>

            {activePlayer && state.status === "bidding" ? (
              <div className="flex flex-col items-center space-y-6">
                <PlayerCard
                  player={activePlayer}
                  currentBid={state.currentBid}
                  currentBidderName={activeBidder ? activeBidder.name : null}
                  timer={state.timer}
                />

                {/* Bidding Control Panel */}
                <div className="w-full grid grid-cols-3 gap-3">
                  <button
                    onClick={state.isTimerRunning ? pauseTimer : startTimer}
                    className={`py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
                      state.isTimerRunning
                        ? "bg-amber-500/20 border border-amber-500/30 text-amber-400 hover:bg-amber-500 hover:text-black"
                        : "bg-green-500/20 border border-green-500/30 text-green-400 hover:bg-green-500 hover:text-black shadow-[0_0_15px_rgba(34,197,94,0.15)] animate-pulse"
                    }`}
                  >
                    {state.isTimerRunning 
                      ? "⏸️ Pause Clock" 
                      : state.currentBid === 0 
                      ? "🚀 Start Bidding" 
                      : "▶️ Resume Clock"}
                  </button>

                  <button
                    onClick={resetTimer}
                    className="py-3 rounded-xl bg-neutral-800 border border-white/5 text-white hover:bg-neutral-700 text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    🔄 Reset Clock
                  </button>

                  <button
                    onClick={handleUnsold}
                    className="py-3 rounded-xl bg-neutral-800 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    ⚠️ Mark Unsold
                  </button>
                </div>

                {/* Confirm Sale Block */}
                {state.currentBidderId && (
                  <button
                    onClick={handleSold}
                    className="w-full py-4 bg-gold-gradient text-black font-black uppercase tracking-widest rounded-xl hover:shadow-neon-gold hover:scale-[1.01] transition-all text-sm"
                  >
                    🔨 SOLDIER OUT! SOLD TO {activeBidder?.name} FOR ₹{state.currentBid}
                  </button>
                )}
              </div>
            ) : (
              <div className="py-20 text-center space-y-6 flex flex-col items-center justify-center">
                {state.status === "lobby" ? (
                  <>
                    <span className="text-6xl block animate-bounce">🏟️</span>
                    <h3 className="text-xl font-bold text-white font-mono uppercase tracking-wider">
                      Auction Ready
                    </h3>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                      Captains are ready with ₹100,000 purses. Click below to randomly select the first player and start the bidding!
                    </p>
                    <button
                      onClick={startAuction}
                      className="px-10 py-4.5 rounded-full text-xs font-black uppercase tracking-widest btn-liquid-gold text-black hover:scale-105 transition-all shadow-neon-gold"
                    >
                      🚀 START FIRST BID
                    </button>
                  </>
                ) : state.status === "finished" ? (
                  <>
                    <span className="text-6xl block">🏆</span>
                    <h3 className="text-xl font-bold text-white font-mono uppercase tracking-wider">
                      Auction Concluded
                    </h3>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                      All players have been successfully auctioned. Check out the rosters and remaining team purses.
                    </p>
                  </>
                ) : (
                  <>
                    <span className="text-6xl block animate-pulse">📢</span>
                    <h3 className="text-xl font-bold text-white font-mono uppercase tracking-wider">
                      Bid Completed
                    </h3>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                      The player has been assigned. Click below to select a random player from the remaining unsold pool and begin their auction!
                    </p>
                    <button
                      onClick={startNextBid}
                      className="px-10 py-4.5 rounded-full text-xs font-black uppercase tracking-widest btn-liquid-gold text-black hover:scale-105 transition-all shadow-neon-gold"
                    >
                      📢 START NEXT BID
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Real-time Bid Log ticker */}
          <div className="bg-glass border border-white/5 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
              Live Bid Ticker (Broadcast Feed)
            </h3>
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2">
              {state.bidHistory.length > 0 ? (
                state.bidHistory.map((bid, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center text-xs font-mono p-2.5 rounded-lg bg-black/30 border border-white/5"
                  >
                    <span className="text-neutral-400">
                      {new Date(bid.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-white font-bold">{bid.teamName}</span>
                    <span className="text-gold font-bold">₹{bid.amount}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-neutral-500 text-center py-6 font-mono">
                  Waiting for bids...
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Player catalog selector */}
        <div className="space-y-6">
          <div className="bg-glass border border-white/5 rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-bold tracking-wider uppercase border-b border-white/5 pb-2 text-neutral-400">
              Player Roster Pool
            </h2>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
              {state.players.map((player) => {
                const isSelected = state.activePlayerId === player.id;
                
                return (
                  <div
                    key={player.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-cyber-blue/10 border-cyber-blue"
                        : player.status === "sold"
                        ? "bg-neutral-900/40 border-green-500/20 opacity-50"
                        : player.status === "unsold" && player.soldTo // customized unsold marker
                        ? "bg-red-950/20 border-red-500/20"
                        : "bg-black/30 border-white/5 hover:border-white/15 cursor-pointer"
                    }`}
                    onClick={() => {
                      if (player.status === "unsold") {
                        setActivePlayer(player.id);
                      }
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{player.avatar}</span>
                      <div>
                        <h4 className="text-xs font-bold text-white">{player.name}</h4>
                        <p className="text-[10px] text-neutral-400 font-mono">
                          {player.role} | Rating: {player.rating}
                        </p>
                      </div>
                    </div>

                    <div>
                      {player.status === "sold" ? (
                        <span className="text-[10px] font-mono text-green-400 uppercase font-bold">
                          Sold (₹{player.soldPrice})
                        </span>
                      ) : player.status === "unsold" && state.activePlayerId === player.id ? (
                        <span className="text-[10px] font-mono text-cyber-cyan animate-pulse font-bold">
                          Bidding...
                        </span>
                      ) : (
                        <button
                          disabled={player.status !== "unsold"}
                          className="px-2.5 py-1 rounded-md bg-gold text-black font-bold text-[9px] uppercase tracking-wider hover:scale-105 transition-transform"
                        >
                          Bid &rarr;
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Cinematic Sold Modals for Admin overlay */}
      {state.status === "sold" && !dismissedSold && activePlayer && activeBidder && (
        <SoldOverlay
          player={activePlayer}
          team={activeBidder}
          onClose={() => {
            setDismissedSold(true);
            startNextBid();
          }}
          isAdmin={true}
        />
      )}

      {/* Cinematic Unsold modal */}
      {state.status === "unsold" && !dismissedUnsold && activePlayer && (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/95 backdrop-blur-md">
          <div className="text-center space-y-6">
            <span className="text-7xl block animate-bounce">⚠️</span>
            <h2 className="text-5xl font-black text-red-500 uppercase tracking-wide">
              PLAYER UNSOLD
            </h2>
            <p className="text-lg text-neutral-300">
              No bids were received for <span className="font-bold text-white">{activePlayer.name}</span>.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setDismissedUnsold(true);
                  startNextBid();
                }}
                className="px-6 py-2.5 bg-gold-gradient text-black font-black uppercase tracking-widest text-xs rounded-full hover:scale-105 transition-all shadow-neon-gold"
              >
                Next Random Bid &rarr;
              </button>
              <button
                onClick={() => {
                  setDismissedUnsold(true);
                  clearActivePlayer();
                }}
                className="px-6 py-2.5 bg-neutral-800 border border-white/10 hover:bg-neutral-700 text-white rounded-full font-mono uppercase tracking-widest text-xs transition-all"
              >
                Back to Catalog
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
