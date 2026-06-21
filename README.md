# Turf Titans Auction 2026 — Legends Are Not Chosen. They Are Bid For.

Turf Titans Auction is a premium, production-ready, real-time player auction dashboard built with Next.js, Framer Motion, Express, Socket.io, and Firebase Firestore. Inspired by high-end dark-theme developer dashboards, the platform is designed to coordinate active live bids, synchronize timer states, and manage remaining team purse balances.

---

## 🚀 Quick Start & Installation

Ensure you have [Node.js (v18+)](https://nodejs.org/) installed.

### 1. Set Up the Repository

```bash
# Navigate to project directory
cd TPL

# Install dependencies
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory and configure your Firebase credentials if you wish to enable remote database synchronization:

```env
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"
```

*Note: If no Firebase environment variables are provided, the system automatically falls back to local multi-tab WebSocket synchronization.*

### 3. Run the Servers

#### Running in Development Mode
Starts the custom Express server integrating Socket.io alongside Next.js:
```bash
npm run dev
```
*The application will boot at `http://localhost:3000`.*

#### Production Build & Compilation
Verify types, linting, and compile the static routes:
```bash
npm run build
npm run start
```

---

## 🛠️ Technology Stack

### Frontend & UI
- **Next.js 14** (App Router) & **React 18**
- **Tailwind CSS** (Vibrant dark-mode and custom gradients)
- **Framer Motion** (Smoothed, cinematic card entry and overlay sweeps)
- **Canvas Confetti** (User delight overlay animation on player lock-ins)

### Real-Time Synchronization Infrastructure
1. **Socket.io Broker**: Runs via `server.js` to broadcast state updates across distinct devices instantly.
2. **Firebase Firestore Listener**: Enables serverless snapshots and cross-device sync on production hosts (e.g. Netlify/Vercel).
3. **BroadcastChannel API**: Manages intra-browser multi-tab synchronization seamlessly, reducing socket workload.
4. **Local Storage Hydration**: Protects auction progress from sudden page refreshes by caching local states.

---

## ⚡ Main Portals

1. **Main Lobby (`/`)**: Displays cinematic Turf Titans presentation and role selector cards.
2. **Admin Desk (`/admin`)**: Serves as the single source of truth. Features timer play/pause/reset controls, manual "unsold" flags, and bidding lock-ins.
3. **Captain Panel (`/captain?team=<id>`)**: Custom panel for franchise leaders to scale bid increments (+500, +1000, +2500, +5000), place bids, and view real-time squad purse trackers.
4. **Live Spectator Arena (`/viewer`)**: Immersive broadcasting screen featuring active player stats, high-alert countdown audio, and real-time transaction history logs.
5. **Leaderboards (`/leaderboard`)**: Detailed metrics listing roster size, squad value, average player purchases, and highest acquisition costs.

---

## 🛡️ Auction Rules & Guardrails
- **Squad Size Limit**: Max squad size of **8** players (1 pre-assigned Captain + 7 auction slots).
- **Starting Price**: Player bidding begins at **₹1,000 Coins**.
- **Purse Cap**: Total starting budget of **₹100,000 Coins** per franchise. Bidding buttons are automatically disabled if the next bid exceeds the remaining purse.

---

## 📐 Application Architecture & Flow

The sequence diagram below displays how the coordinator console broadcasts real-time states to client dashboards:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin Console (/admin)
    actor Captain as Captain Tab (/captain)
    actor Spectator as Spectator Tab (/viewer)
    participant Channel as BroadcastChannel (Local)
    participant WS as Socket.io Server (server.js)
    participant DB as Firebase Firestore (Cloud)

    %% Admin action
    Admin->>Admin: Select player & Click Start
    Admin->>Channel: Post message: STATE_UPDATE
    Admin->>WS: Emit state-change
    Admin->>DB: Write document setDoc()

    %% Real-time synchronization receivers
    Channel-->>Captain: Sync state & re-render UI
    Channel-->>Spectator: Sync state & update view
    
    WS-->>Captain: socket.on("state-update")
    WS-->>Spectator: socket.on("state-update")

    DB-->>Captain: onSnapshot() (Cloud sync)
    DB-->>Spectator: onSnapshot() (Cloud sync)
```

---

## 🧠 Development Phases

### Phase 1: Context & Core Logic
- Created robust type structures for `Player`, `Team`, `Bid`, and `AuctionState`.
- Programmed timer loops and action reducers (sold, unsold, reset, place bid) in a consolidated React Context state provider.

### Phase 2: real-time Sync Implementation
- Built the custom Express/HTTP broker inside `server.js` to run Socket.io.
- Implemented state sync fallback pipelines (Local BroadcastChannel ➔ WebSockets ➔ Cloud Firestore).

### Phase 3: Portal Layouts & Animations
- Constructed responsive HUD screens for team owners and viewers.
- Added glowing neon cards, sound effects for countdowns, and confetti overlays.

---

## 💡 Key Design Assumptions
1. **Admin Authority**: Only the admin page (`/admin`) triggers the `setInterval` countdown. This ensures consistent tick speeds across clients and avoids multiple competing timer loops.
2. **Local Storage Redundancy**: The app attempts to hydrate states from local storage. If a reset is triggered, the system clears the cache across all devices.

---

This project is a part of a hackathon run by https://katomaran.com
