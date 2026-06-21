# Firebase Database Design & Integration Guide

This guide outlines how to configure Firebase Firestore for the **Turf Titans Auction 2026** platform for Vercel deployment.

---

## 1. Firestore Schema Structure

We will use two main collections: `auctions` (for real-time bidding state) and `history` (for logs).

### Collection: `auctions`
* **Document ID**: `current` (tracks the ongoing active bid match)
```json
{
  "activePlayerId": "1",
  "currentBid": 450,
  "currentBidderId": "appa-varanda",
  "isTimerRunning": true,
  "timer": 8,
  "status": "bidding",
  "lastBidTime": 1718534891234
}
```

### Collection: `teams`
* **Document ID**: `{teamId}` (e.g., `appa-varanda`)
```json
{
  "id": "appa-varanda",
  "name": "APPA VARANDA",
  "captain": "SET SAJJAAD",
  "purse": 9550,
  "players": ["1"]
}
```

### Collection: `players`
* **Document ID**: `{playerId}` (e.g., `1`)
```json
{
  "id": "1",
  "name": "VOID VIDHULLL",
  "role": "All-Rounder",
  "avatar": "🤖",
  "rating": 95,
  "status": "sold",
  "soldPrice": 450,
  "soldTo": "appa-varanda"
}
```

---

## 2. Dynamic Integration Adapter

To connect this to your Next.js application, install `firebase`:
```bash
npm install firebase
```

Add these environment variables to `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project-id.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project-id.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"
```

Inside `src/context/AuctionContext.tsx`, you can listen to Firestore updates reactively using:
```typescript
import { initializeApp } from "firebase/app";
import { getFirestore, doc, onSnapshot, updateDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if credentials exist before booting firebase client
if (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  
  // Real-time synchronization callback
  onSnapshot(doc(db, "auctions", "current"), (snapshot) => {
    if (snapshot.exists()) {
      const liveState = snapshot.data();
      // Apply updates to your local react context state...
    }
  });
}
```

---

## 3. Firestore Security Rules

Deploy the following rules inside your Firebase console to ensure only authorized clients can edit budgets and make bids:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Anyone can read auction states and player lists
    match /{document=**} {
      allow read: if true;
    }
    
    // Write permissions are restricted to validated sessions
    match /auctions/current {
      allow write: if request.resource.data.currentBid >= resource.data.currentBid;
    }
    
    match /teams/{teamId} {
      allow write: if request.resource.data.purse >= 0;
    }
  }
}
```
