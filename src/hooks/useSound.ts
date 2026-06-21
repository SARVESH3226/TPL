"use client";

import { useRef, useState } from "react";

export const useSound = () => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [muted, setMuted] = useState(false);

  // Initialize AudioContext on first interaction
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioCtxClass = typeof window !== "undefined" 
        ? window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext 
        : null;
      if (AudioCtxClass) {
        audioCtxRef.current = new AudioCtxClass();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  };

  const toggleMute = () => {
    setMuted((prev) => !prev);
  };

  const playSound = (freqs: number[], duration: number, type: OscillatorType = "sine", sweep = false, sweepEndFreq = 0) => {
    if (muted) return;
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqs[0], now);
    
    if (sweep && sweepEndFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(sweepEndFreq, now + duration);
    }

    gainNode.gain.setValueAtTime(0.15, now);
    // Smooth decay
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  };

  // Play crisp bid chime
  const playBidSound = () => {
    // Sharp rising synthesised tone
    playSound([300], 0.15, "triangle", true, 900);
  };

  // Play epic sold fanfare
  const playSoldSound = () => {
    if (muted) return;
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5 major chord

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      
      gainNode.gain.setValueAtTime(0.08, now + idx * 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.8);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.8);
    });
  };

  // Play disappointed unsold sound
  const playUnsoldSound = () => {
    playSound([220], 0.5, "sawtooth", true, 110);
  };

  // Play countdown click
  const playTickSound = (isHighAlert = false) => {
    if (isHighAlert) {
      // Urgent buzzer tick
      playSound([580], 0.12, "triangle", true, 290);
    } else {
      // Soft mechanical click
      playSound([1200], 0.02, "sine");
    }
  };

  return {
    playBidSound,
    playSoldSound,
    playUnsoldSound,
    playTickSound,
    muted,
    toggleMute,
    initAudio
  };
};
