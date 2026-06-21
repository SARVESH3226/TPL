"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, onSnapshot, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const hasFirebaseConfig = typeof window !== "undefined" && !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const firebaseApp = hasFirebaseConfig ? (getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()) : null;
const firestoreDb = firebaseApp ? getFirestore(firebaseApp) : null;

// Types
export interface PlayerStats {
  matches: number;
  rating: number;
  stat1: { label: string; value: string | number };
  stat2: { label: string; value: string | number };
  stat3: { label: string; value: string | number };
}

export interface Player {
  id: string;
  name: string;
  role: "Batsman" | "Bowler" | "All-Rounder" | "Wicketkeeper";
  avatar: string;
  rating: number;
  stats: PlayerStats;
  status: "unsold" | "bidding" | "sold";
  soldPrice?: number;
  soldTo?: string; // Team ID
}

export interface Team {
  id: string;
  name: string;
  captain: string;
  purse: number;
  players: string[]; // Player IDs
}

export interface Bid {
  teamId: string;
  teamName: string;
  amount: number;
  timestamp: number;
}

export interface AuctionState {
  players: Player[];
  teams: Team[];
  shuffledOrder: string[]; // Randomized order of player IDs
  activePlayerId: string | null;
  currentBid: number;
  currentBidderId: string | null;
  timer: number;
  isTimerRunning: boolean;
  status: "lobby" | "bidding" | "sold" | "unsold" | "finished";
  bidHistory: Bid[];
  lastBidTime: number;
}

interface AuctionContextProps {
  state: AuctionState;
  startAuction: () => void;
  startNextBid: () => void;
  placeBid: (teamId: string, increment: number) => boolean;
  confirmSold: () => void;
  confirmUnsold: () => void;
  resetAuction: () => void;
  selectActivePlayerId: string | null;
  setActivePlayer: (playerId: string) => void;
  clearActivePlayer: () => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
}

// Shuffled array helper is omitted to avoid unused variable errors

// 18 Players pool
const INITIAL_PLAYERS: Player[] = [
  {
    id: "1",
    name: "VOID VIDHULLL",
    role: "All-Rounder",
    avatar: "🤖",
    rating: 95,
    stats: {
      matches: 120,
      rating: 95,
      stat1: { label: "Code Speed", value: "98 KLOC" },
      stat2: { label: "Debugging Rate", value: "94%" },
      stat3: { label: "Coffee Intake", value: "8 Cups/day" }
    },
    status: "unsold"
  },
  {
    id: "2",
    name: "STACK SIVA",
    role: "Batsman",
    avatar: "🥞",
    rating: 93,
    stats: {
      matches: 98,
      rating: 93,
      stat1: { label: "Stack Overflow Rank", value: "Top 0.5%" },
      stat2: { label: "Clean Code Index", value: "96%" },
      stat3: { label: "Refactoring Speed", value: "92/100" }
    },
    status: "unsold"
  },
  {
    id: "3",
    name: "UPPERCASE UDHAY",
    role: "Bowler",
    avatar: "🔠",
    rating: 89,
    stats: {
      matches: 84,
      rating: 89,
      stat1: { label: "Linting Score", value: "99/100" },
      stat2: { label: "Git Commits", value: "1.4k" },
      stat3: { label: "PR Approvals", value: "92%" }
    },
    status: "unsold"
  },
  {
    id: "4",
    name: "SERVER SARVESHAA",
    role: "Wicketkeeper",
    avatar: "🖥️",
    rating: 94,
    stats: {
      matches: 112,
      rating: 94,
      stat1: { label: "Server Latency", value: "1.8ms" },
      stat2: { label: "Requests Handled", value: "1.2M/s" },
      stat3: { label: "Uptime SLA", value: "99.99%" }
    },
    status: "unsold"
  },
  {
    id: "5",
    name: "SILENCER SARVESH",
    role: "Bowler",
    avatar: "🤫",
    rating: 88,
    stats: {
      matches: 76,
      rating: 88,
      stat1: { label: "Bug-Free Commits", value: "95%" },
      stat2: { label: "Silent Deployments", value: "48" },
      stat3: { label: "Stealth Index", value: "98/100" }
    },
    status: "unsold"
  },
  {
    id: "6",
    name: "TERMINAL THARANI",
    role: "Batsman",
    avatar: "🐚",
    rating: 91,
    stats: {
      matches: 95,
      rating: 91,
      stat1: { label: "CLI commands/min", value: "135" },
      stat2: { label: "Automation Scripts", value: "164" },
      stat3: { label: "BASH Proficiency", value: "97%" }
    },
    status: "unsold"
  },
  {
    id: "7",
    name: "SOFTWARE SABHARI",
    role: "All-Rounder",
    avatar: "⚙️",
    rating: 90,
    stats: {
      matches: 90,
      rating: 90,
      stat1: { label: "Full Stack Score", value: "94%" },
      stat2: { label: "Architecture Audits", value: "24" },
      stat3: { label: "Multi-Language Index", value: "8/10" }
    },
    status: "unsold"
  },
  {
    id: "8",
    name: "VECTOR VICKYYY",
    role: "Bowler",
    avatar: "📈",
    rating: 87,
    stats: {
      matches: 70,
      rating: 87,
      stat1: { label: "UI Pixel Perfection", value: "98%" },
      stat2: { label: "Math & Algorithms", value: "95%" },
      stat3: { label: "SVG Path Drawing", value: "10/10" }
    },
    status: "unsold"
  },
  {
    id: "9",
    name: "NULL POINTER NIHELESH",
    role: "Batsman",
    avatar: "🚫",
    rating: 89,
    stats: {
      matches: 82,
      rating: 89,
      stat1: { label: "Exception Catch Rate", value: "99.8%" },
      stat2: { label: "TypeScript Strictness", value: "100%" },
      stat3: { label: "Memory Leak Fixes", value: "84" }
    },
    status: "unsold"
  },
  {
    id: "10",
    name: "SPAM SANTHOSH",
    role: "Wicketkeeper",
    avatar: "📨",
    rating: 86,
    stats: {
      matches: 64,
      rating: 86,
      stat1: { label: "PR Merge Rate", value: "18/day" },
      stat2: { label: "Typing Speed", value: "115 WPM" },
      stat3: { label: "Draft Comments", value: "2.4k" }
    },
    status: "unsold"
  },
  {
    id: "11",
    name: "SEMAPHORE SHREYAS",
    role: "All-Rounder",
    avatar: "🚦",
    rating: 92,
    stats: {
      matches: 105,
      rating: 92,
      stat1: { label: "Concurrency Mastery", value: "98%" },
      stat2: { label: "Deadlock Solves", value: "45" },
      stat3: { label: "Thread Safety Index", value: "99/100" }
    },
    status: "unsold"
  },
  {
    id: "12",
    name: "ABSTRACT ABHI",
    role: "Batsman",
    avatar: "🖼️",
    rating: 90,
    stats: {
      matches: 88,
      rating: 90,
      stat1: { label: "OOP Polymorphism", value: "10/10" },
      stat2: { label: "Interface Abstractions", value: "125" },
      stat3: { label: "DRY Compliance", value: "97%" }
    },
    status: "unsold"
  },
  {
    id: "13",
    name: "PDF PUGAL",
    role: "Bowler",
    avatar: "📄",
    rating: 85,
    stats: {
      matches: 55,
      rating: 85,
      stat1: { label: "Report Engines", value: "3 Types" },
      stat2: { label: "Document Compression", value: "45%" },
      stat3: { label: "Encoding Integrity", value: "99%" }
    },
    status: "unsold"
  },
  {
    id: "14",
    name: "SKETCH SAULATH",
    role: "All-Rounder",
    avatar: "🎨",
    rating: 91,
    stats: {
      matches: 92,
      rating: 91,
      stat1: { label: "Figma to CSS", value: "100%" },
      stat2: { label: "Design System Tokens", value: "450+" },
      stat3: { label: "Web Animations", value: "98%" }
    },
    status: "unsold"
  },
  {
    id: "15",
    name: "SANA",
    role: "All-Rounder",
    avatar: "🌟",
    rating: 92,
    stats: {
      matches: 105,
      rating: 92,
      stat1: { label: "Agility Score", value: "96%" },
      stat2: { label: "Match Winning Rate", value: "94%" },
      stat3: { label: "Strike Index", value: "10/10" }
    },
    status: "unsold"
  }
];

const INITIAL_TEAMS: Team[] = [
  {
    id: "cyber-titans",
    name: "CYBER TITANS",
    captain: "SET SAJJAAD",
    purse: 100000, // 100,000 Coins
    players: []
  },
  {
    id: "silicon-spartans",
    name: "SILICON SPARTANS",
    captain: "SOURCE CODE SOMESH",
    purse: 100000, // 100,000 Coins
    players: []
  }
];

const INITIAL_STATE: AuctionState = {
  players: INITIAL_PLAYERS,
  teams: INITIAL_TEAMS,
  shuffledOrder: [],
  activePlayerId: null,
  currentBid: 0,
  currentBidderId: null,
  timer: 120,
  isTimerRunning: false,
  status: "lobby",
  bidHistory: [],
  lastBidTime: 0
};

const AuctionContext = createContext<AuctionContextProps | undefined>(undefined);

export const AuctionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuctionState>(() => {
    // Attempt local storage hydration
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("tpl_auction_state");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Failed to parse local auction state, resetting", e);
        }
      }
    }
    return INITIAL_STATE;
  });

  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const socketRef = useRef<Socket | null>(null);

  // Sync state helper that saves to local storage and broadcasts
  const updateStateAndSync = (newState: AuctionState) => {
    setState(newState);
    if (typeof window !== "undefined") {
      localStorage.setItem("tpl_auction_state", JSON.stringify(newState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: newState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", newState);
      }
      if (firestoreDb) {
        setDoc(doc(firestoreDb, "auctions", "current"), newState).catch((err) => {
          console.error("Firestore sync write error:", err);
        });
      }
    }
  };

  // Setup Broadcast Channel & Socket.io for sync
  useEffect(() => {
    if (typeof window !== "undefined") {
      // 1. BroadcastChannel for single-browser multi-tab sync
      const channel = new BroadcastChannel("tpl_auction_channel");
      broadcastChannelRef.current = channel;

      channel.onmessage = (event) => {
        if (event.data?.type === "STATE_UPDATE") {
          setState(event.data.state);
        }
      };

      // 2. Socket.io client for cross-device sync
      const socket = io({ autoConnect: true });
      socketRef.current = socket;

      socket.on("state-update", (serverState: AuctionState) => {
        setState(serverState);
        localStorage.setItem("tpl_auction_state", JSON.stringify(serverState));
      });

      // 3. Firestore Snapshot Listener (For cross-device production)
      let unsubscribeFirestore: (() => void) | null = null;
      const isAdmin = window.location.pathname.includes("/admin");

      if (firestoreDb && !isAdmin) {
        unsubscribeFirestore = onSnapshot(doc(firestoreDb, "auctions", "current"), (snapshot) => {
          if (snapshot.exists()) {
            const remoteState = snapshot.data() as AuctionState;
            setState(remoteState);
            localStorage.setItem("tpl_auction_state", JSON.stringify(remoteState));
          }
        });
      }

      // Sync latest state to storage on launch
      const saved = localStorage.getItem("tpl_auction_state");
      if (!saved) {
        localStorage.setItem("tpl_auction_state", JSON.stringify(INITIAL_STATE));
      }

      return () => {
        channel.close();
        socket.disconnect();
        if (unsubscribeFirestore) unsubscribeFirestore();
      };
    }
  }, []);

  // Push state to Firestore whenever it changes locally on the Admin console (source of truth)
  useEffect(() => {
    const isAdmin = typeof window !== "undefined" && window.location.pathname.includes("/admin");
    if (isAdmin && firestoreDb) {
      setDoc(doc(firestoreDb, "auctions", "current"), state).catch((err) => {
        console.error("Firestore sync write error:", err);
      });
    }
  }, [state]);

  // Auto progression loop triggers on timeout
  const triggerAutoTransition = (currentState: AuctionState) => {
    // Determine sold or unsold automatically
    const isSold = currentState.currentBidderId !== null;
    const playerId = currentState.activePlayerId;
    const teamId = currentState.currentBidderId;
    const price = currentState.currentBid;

    let nextPlayers = [...currentState.players];
    let nextTeams = [...currentState.teams];

    if (isSold && playerId && teamId) {
      // Record Sale
      nextPlayers = currentState.players.map((p) => {
        if (p.id === playerId) {
          return { ...p, status: "sold" as const, soldPrice: price, soldTo: teamId };
        }
        return p;
      });

      nextTeams = currentState.teams.map((t) => {
        if (t.id === teamId) {
          return { ...t, purse: t.purse - price, players: [...t.players, playerId] };
        }
        return t;
      });
    }

    const nextStatus = isSold ? "sold" : "unsold";

    // Set transition state first to display sold/unsold cinematic
    const midState: AuctionState = {
      ...currentState,
      players: nextPlayers,
      teams: nextTeams,
      status: nextStatus,
      isTimerRunning: false
    };
    updateStateAndSync(midState);
  };

  // Timer logic (only runs on the admin console to act as the single source of truth)
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    const isAdmin = typeof window !== "undefined" && window.location.pathname.includes("/admin");

    if (isAdmin && state.isTimerRunning && state.status === "bidding" && state.timer > 0) {
      interval = setInterval(() => {
        setState((prev) => {
          const nextTimer = prev.timer - 1;
          const nextState = {
            ...prev,
            timer: nextTimer,
            isTimerRunning: nextTimer > 0,
          };

          // On timer end, trigger transition
          if (nextTimer === 0) {
            clearInterval(interval!);
            if (nextState.currentBidderId !== null) {
              triggerAutoTransition(nextState);
            } else {
              // No bid: reset to 120 and pause. Sync this change!
              const pausedState = {
                ...prev,
                timer: 120,
                isTimerRunning: false
              };
              if (typeof window !== "undefined") {
                localStorage.setItem("tpl_auction_state", JSON.stringify(pausedState));
                if (broadcastChannelRef.current) {
                  broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: pausedState });
                }
                if (socketRef.current && socketRef.current.connected) {
                  socketRef.current.emit("state-change", pausedState);
                }
              }
              return pausedState;
            }
          }

          if (typeof window !== "undefined" && nextTimer > 0) {
            localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
            if (broadcastChannelRef.current) {
              broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
            }
            if (socketRef.current && socketRef.current.connected) {
              socketRef.current.emit("state-change", nextState);
            }
          }
          return nextState;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isTimerRunning, state.timer, state.status]);

  // Operations
  const startAuction = () => {
    // Select a random player from INITIAL_PLAYERS
    const randomIdx = Math.floor(Math.random() * INITIAL_PLAYERS.length);
    const firstPlayer = INITIAL_PLAYERS[randomIdx];

    const nextState: AuctionState = {
      ...INITIAL_STATE,
      activePlayerId: firstPlayer.id,
      timer: 120,
      isTimerRunning: false, // Start clock paused
      status: "bidding"
    };

    updateStateAndSync(nextState);
  };

  const startNextBid = () => {
    setState((latestState) => {
      const unsoldPlayers = latestState.players.filter((p) => p.status === "unsold");

      if (unsoldPlayers.length === 0) {
        const finishedState: AuctionState = {
          ...latestState,
          status: "finished",
          activePlayerId: null,
          isTimerRunning: false
        };

        localStorage.setItem("tpl_auction_state", JSON.stringify(finishedState));
        if (broadcastChannelRef.current) {
          broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: finishedState });
        }
        if (socketRef.current && socketRef.current.connected) {
          socketRef.current.emit("state-change", finishedState);
        }
        return finishedState;
      }

      // Pick a random player from unsold list
      const randomIdx = Math.floor(Math.random() * unsoldPlayers.length);
      const nextPlayer = unsoldPlayers[randomIdx];

      const nextState: AuctionState = {
        ...latestState,
        activePlayerId: nextPlayer.id,
        currentBid: 0,
        currentBidderId: null,
        timer: 120,
        isTimerRunning: false, // Start clock paused
        status: "bidding",
        bidHistory: []
      };

      localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", nextState);
      }
      return nextState;
    });
  };

  const placeBid = (teamId: string, increment: number): boolean => {
    if (state.status !== "bidding" || !state.activePlayerId) return false;

    const team = state.teams.find((t) => t.id === teamId);
    if (!team) return false;

    // Rules: Max squad size of 8 (1 captain + 7 bought players)
    if (team.players.length >= 7) {
      alert(`Team ${team.name} already reached the maximum roster size of 8 (including Captain)!`);
      return false;
    }

    const nextBid = state.currentBid === 0 ? 1000 : state.currentBid + increment; // Starts at 1000 for 100k budget

    // Check if the team has enough purse remaining
    if (team.purse < nextBid) {
      alert(`Insufficient funds! Team ${team.name} has only ₹${team.purse} Coins left.`);
      return false;
    }

    const newBid: Bid = {
      teamId,
      teamName: team.name,
      amount: nextBid,
      timestamp: Date.now()
    };

    updateStateAndSync({
      ...state,
      currentBid: nextBid,
      currentBidderId: teamId,
      timer: 120, // Reset countdown back to 120 seconds on bid
      isTimerRunning: true,
      bidHistory: [newBid, ...state.bidHistory],
      lastBidTime: Date.now()
    });

    return true;
  };

  const confirmSold = () => {
    setState((latestState) => {
      if (!latestState.activePlayerId || !latestState.currentBidderId) return latestState;

      const playerId = latestState.activePlayerId;
      const teamId = latestState.currentBidderId;
      const price = latestState.currentBid;

      const nextPlayers = latestState.players.map((p) => {
        if (p.id === playerId) {
          return { ...p, status: "sold" as const, soldPrice: price, soldTo: teamId };
        }
        return p;
      });

      const nextTeams = latestState.teams.map((t) => {
        if (t.id === teamId) {
          return { ...t, purse: t.purse - price, players: [...t.players, playerId] };
        }
        return t;
      });

      const nextState: AuctionState = {
        ...latestState,
        players: nextPlayers,
        teams: nextTeams,
        status: "sold",
        isTimerRunning: false
      };

      localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", nextState);
      }
      return nextState;
    });
  };

  const confirmUnsold = () => {
    setState((latestState) => {
      if (!latestState.activePlayerId) return latestState;

      const playerId = latestState.activePlayerId;

      const nextPlayers = latestState.players.map((p) => {
        if (p.id === playerId) {
          return { ...p, status: "unsold" as const };
        }
        return p;
      });

      const nextState: AuctionState = {
        ...latestState,
        players: nextPlayers,
        status: "unsold",
        isTimerRunning: false
      };

      localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", nextState);
      }
      return nextState;
    });
  };

  const resetAuction = () => {
    if (confirm("Are you sure you want to reset the auction? All teams, purse values, and rosters will be restored to defaults.")) {
      updateStateAndSync(INITIAL_STATE);
    }
  };

  const setActivePlayer = (playerId: string) => {
    setState((latestState) => {
      const player = latestState.players.find((p) => p.id === playerId);
      if (!player || player.status !== "unsold") return latestState;

      const nextState: AuctionState = {
        ...latestState,
        activePlayerId: playerId,
        currentBid: 0,
        currentBidderId: null,
        timer: 120,
        isTimerRunning: false, // Start clock paused
        status: "bidding",
        bidHistory: []
      };

      localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", nextState);
      }
      return nextState;
    });
  };

  const clearActivePlayer = () => {
    setState((latestState) => {
      const nextState: AuctionState = {
        ...latestState,
        activePlayerId: null,
        currentBid: 0,
        currentBidderId: null,
        timer: 120,
        isTimerRunning: false,
        status: "lobby",
        bidHistory: []
      };

      localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", nextState);
      }
      return nextState;
    });
  };

  const startTimer = () => {
    setState((latestState) => {
      const nextState = {
        ...latestState,
        isTimerRunning: true
      };
      localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", nextState);
      }
      return nextState;
    });
  };

  const pauseTimer = () => {
    setState((latestState) => {
      const nextState = {
        ...latestState,
        isTimerRunning: false
      };
      localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", nextState);
      }
      return nextState;
    });
  };

  const resetTimer = () => {
    setState((latestState) => {
      const nextState = {
        ...latestState,
        timer: 120,
        isTimerRunning: false
      };
      localStorage.setItem("tpl_auction_state", JSON.stringify(nextState));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: "STATE_UPDATE", state: nextState });
      }
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("state-change", nextState);
      }
      return nextState;
    });
  };

  const selectActivePlayerId = state.activePlayerId;

  return (
    <AuctionContext.Provider
      value={{
        state,
        startAuction,
        startNextBid,
        placeBid,
        confirmSold,
        confirmUnsold,
        resetAuction,
        selectActivePlayerId,
        setActivePlayer,
        clearActivePlayer,
        startTimer,
        pauseTimer,
        resetTimer
      }}
    >
      {children}
    </AuctionContext.Provider>
  );
};

export const useAuction = () => {
  const context = useContext(AuctionContext);
  if (!context) {
    throw new Error("useAuction must be used within an AuctionProvider");
  }
  return context;
};
