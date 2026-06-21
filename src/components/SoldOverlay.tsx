"use client";

import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { Player, Team } from "@/context/AuctionContext";

interface SoldOverlayProps {
  player: Player | null;
  team: Team | null;
  onClose?: () => void;
  isAdmin?: boolean;
}

export const SoldOverlay: React.FC<SoldOverlayProps> = ({
  player,
  team,
  onClose,
  isAdmin = false,
}) => {
  useEffect(() => {
    if (player && team) {
      // Fire confetti explosions
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

      const randomInRange = (min: number, max: number) => {
        return Math.random() * (max - min) + min;
      };

      const interval: NodeJS.Timeout = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        
        // Confetti from two sources
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [player, team]);

  if (!player || !team) return null;

  const isAppaVaranda = team.id === "cyber-titans";

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/90 backdrop-blur-md transition-all duration-500 animate-pulse-glow">
      {/* High impact background light beam */}
      <div className={`absolute w-[600px] h-[600px] rounded-full blur-[180px] opacity-20 pointer-events-none ${
        isAppaVaranda ? "bg-cyber-blue" : "bg-gold"
      }`} />

      <div className="text-center space-y-6 max-w-2xl px-6 relative z-10">
        
        {/* SOLD title */}
        <h2 className="text-sm font-black tracking-[0.5em] uppercase text-neutral-400">
          🔥 BIDDING CONCLUDED 🔥
        </h2>

        <div className="relative inline-block">
          <div className="text-8xl sm:text-9xl font-black italic tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-400 to-yellow-500 filter drop-shadow-[0_0_35px_rgba(239,68,68,0.7)] animate-bounce">
            SOLD!
          </div>
        </div>

        {/* Player card fly-in representation */}
        <div className="bg-glass-gold border border-gold/20 rounded-3xl p-6 md:p-8 shadow-neon-gold max-w-md mx-auto transform scale-100 transition-all">
          <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-mono font-semibold">ACQUIRED PLAYER</span>
          <h3 className="text-3xl font-black text-white tracking-wide mt-1">{player.name}</h3>
          
          <div className="flex justify-center items-baseline gap-1 mt-4">
            <span className="text-lg text-gold font-bold">₹</span>
            <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gold-light to-gold">
              {player.soldPrice}
            </span>
            <span className="text-xs text-neutral-400 font-mono ml-1">Coins</span>
          </div>
        </div>

        {/* Purchasing Team */}
        <div className="space-y-2 pt-4">
          <p className="text-sm font-mono text-neutral-400 uppercase tracking-wider">Acquired By</p>
          <h4 className={`text-3xl md:text-5xl font-black tracking-wider uppercase text-glow-gold ${
            isAppaVaranda ? "text-cyber-cyan text-glow-cyan" : "text-gold-light text-glow-gold"
          }`}>
            {team.name}
          </h4>
          <p className="text-xs text-neutral-500 italic">Captain: {team.captain}</p>
        </div>

        {/* Controls */}
        <div className="pt-8 flex justify-center">
          {isAdmin ? (
            <button
              onClick={onClose}
              className="px-8 py-3 rounded-full font-black text-sm uppercase tracking-widest btn-liquid-gold text-black transition-transform duration-300"
            >
              NEXT AUCTION PLAYER &rarr;
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full border border-white/20 text-neutral-300 hover:text-white hover:border-white transition-all text-xs tracking-widest font-mono uppercase"
            >
              CLOSE PREVIEW
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
