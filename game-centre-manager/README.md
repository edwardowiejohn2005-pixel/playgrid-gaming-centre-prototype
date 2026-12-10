# PLAYGRID Gaming Centre Manager — Prototype v0.1

A responsive frontend prototype for a four-station PS4/PS5 gaming centre.

## Run locally
Open `index.html` in a modern browser. No build step is required.

## Deploy to Netlify
1. Extract this folder.
2. In Netlify, choose **Add new site → Deploy manually**.
3. Drag the project folder (containing `index.html`, `styles.css`, and `app.js`) into the deploy area.

## Prototype features
- Four stations (two PS5, two PS4 as placeholder configuration)
- Start sessions, choose 30/60/120-minute packages
- Live countdown and automatic demo session expiry
- Extend and manually end sessions
- Simulated payment ledger and CSV export
- Centre name and package price settings
- Responsive admin dashboard

## Important limitations
This is a frontend prototype. It does NOT collect real payments, authenticate admins, persist data on a server, or control physical PlayStation consoles. Demo state is held in browser memory and resets on refresh.

## Production architecture
- Frontend: React or this UI rebuilt as a production app
- Backend/API: Node.js
- Database: PostgreSQL/Supabase
- Payments: Paystack with server-side transaction verification and webhook handling
- Local controller: a supported gaming-centre power-management product or a tested local agent. Keep console credentials and control commands out of the browser.
- Timer authority: server-side session expiry, with a local controller able to continue safely during internet outages.

Before choosing the console integration, test the owner's exact PS4/PS5 models, firmware, network setup, TVs, and the controller vendor's documented support. A timer reaching zero in this prototype only records an expiry event; it does not put a real console into Rest Mode.
