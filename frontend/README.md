# Raksha Shield — Frontend Portal

AI-Powered Unified Fraud Intelligence Platform. Designed with a cyber-ops theme (Dark, Glassmorphism, Neon Highlights) and role-specific directories.

## Tech Stack
* **React 18 & Vite**
* **TypeScript**
* **Tailwind CSS & Framer Motion**
* **TanStack Query**
* **React Leaflet** (Interactive Maps)

## Directory Structure
* `/src/pages/Auth/` — Login, Register, Verify OTP
* `/src/pages/Citizen/` — Citizen dashboard, Scam checker, Counterfeit detector
* `/src/pages/Police/` — Police AI Command Center, Fraud node graphs, live streams
* `/src/pages/Admin/` — Executive Admin portal, access controls matrix
* `/src/pages/Complaint/` — Complete Case Lifecycle Management Portal
* `/src/pages/AI/` — AI Scam detection Workspace
* `/src/pages/Investigation/` — AI Forensic investigation & EXIF diagnostics
* `/src/pages/FraudGraph/` — Neo4j visual graph connection cluster directory
* `/src/pages/GIS/` — National crime density Leaflet heatmap
* `/src/pages/Copilot/` — Multimodal copilot assistants
* `/src/pages/Analytics/` — Business Intelligence executive charts

## Setup & Running
1. Clone the repository and navigate to `/frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and configure `VITE_API_URL`.
4. Start the Vite dev server:
   ```bash
   npm run dev
   ```

## Deploying
* **Docker**: Build and run: `docker build -t raksha-frontend . && docker run -p 8080:80 raksha-frontend`
* **Vercel / Netlify**: Auto-configured via `vercel.json` and `netlify.toml` for Single Page App client-side routing rewrites.
