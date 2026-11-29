# TractionLab — Pre-Revenue Demand Intelligence Platform

> **Prove demand before you pitch.**

TractionLab is an AI-powered demand validation, market intelligence, revenue estimation, and app acquisition platform built for vibe-coded applications. It captures empirical market signals (waitlist signups and ethical fake-door price clicks) to calculate a defensible 95% Wilson Demand Score, project revenue scenarios based on Flippa H1 2026 multiples, and connect pre-revenue builders with verified buyers.

---

## 1. Tech Stack & Obsidian Dark Design System

- **Frontend Core**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Router v6
- **3D Interactive Scene**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **Visual Analytics**: Recharts, Custom Equirectangular SVG Vector Geographic Projection
- **AI Generation Engine (Python)**: Pydantic v2, Google Gemini / Groq API wrapper with SSRF protection
- **Obsidian Dark Color Tokens**:
  - Primary Background: `#09090B`
  - Secondary Background: `#101012`
  - Card Background: `#141416`
  - Elevated Surface: `#1C1C20`
  - Gunmetal: `#232429`
  - Border: `#29292F`
  - Primary Text: `#FAFAFA`
  - Secondary Text: `#A1A1AA`
  - Muted Text: `#71717A`
  - Platinum Accent: `#E4E4E7`
  - Ice Blue Accent: `#A5B4FC`

---

## 2. Directory Structure

```
TractionLab_Antigravity/
├── index.html                   # Entry HTML with Inter, Manrope, Newsreader fonts
├── vite.config.ts               # Vite configuration with @/ alias
├── tailwind.config.js           # Obsidian Dark design system tokens
├── tsconfig.json                # Strict TypeScript configuration
├── package.json                 # Node dependencies
├── requirements.txt             # Python AI dependencies (Pydantic, Requests)
├── DEMO_SCRIPT.md               # 10-step judge walkthrough & presentation script
│
├── src/
│   ├── main.tsx                 # React entry point
│   ├── App.tsx                  # Router with public & authenticated layouts
│   ├── index.css                # Obsidian Dark scrollbars, glassmorphism, typography
│   ├── types/
│   │   └── index.ts             # Typed data contract (User, AppProduct, DemandScore, etc.)
│   ├── api/
│   │   ├── client.ts            # Centralized typed API client (FastAPI contract)
│   │   ├── seedData.ts          # Verified seed data (DocuFlow AI, CryptoPrompt, DevPulse)
│   │   └── geoAdapter.ts        # Geographic telemetry adapter & SVG world boundaries
│   ├── context/
│   │   └── AppContext.tsx       # Global state (Active app, role switcher, demo toggle)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx    # Shell with demo banner, responsive mobile drawer
│   │   │   └── Sidebar.tsx      # Collapsible navigation & app selector
│   │   └── canvas/
│   │       ├── Scene.tsx        # 3D Canvas with camera, lighting, and fallback
│   │       ├── HandsAndCore.tsx # Procedural human/robotic hands + metallic core
│   │       ├── ParticleField.tsx# Floating atmospheric particle system
│   │       └── FallbackScene.tsx# Accessible CSS/SVG fallback for non-WebGL
│   └── pages/
│       ├── Home/                # Live interactive 3D WebGL homepage
│       ├── Onboarding/          # 3-step AI app intake & profile extraction
│       ├── Dashboard/           # Builder dashboard, conversion funnel, velocity
│       ├── Studio/              # AI marketing studio (landing, 3 ads, posts, personas)
│       ├── MarketIntel/         # Interactive SVG world map (hover, select, compare)
│       ├── DemandScore/         # Circular metallic sphere & Wilson 95% intervals
│       ├── RevenueValuation/    # Low/Mid/High revenue models & Flippa multiples
│       ├── Marketplace/         # Verified buyer marketplace & needs submission
│       ├── PublicLanding/       # Public waitlist landing (/l/:appId) with fake-door
│       ├── PublicListing/       # Public verified listing badge (/apps/:appId/listing)
│       ├── MyApps/              # Application switcher and portfolio management
│       ├── Matches/             # Bidirectional buyer-app matching interface
│       ├── Settings/            # API base URL configuration & demo mode toggle
│       └── Auth/                # Builder/buyer role selection & demo auth
│
└── generation/                  # Modular Python AI generation package
    ├── __init__.py              # Public function exports
    ├── schemas.py               # Pydantic schemas (AppIntake, Landing, Ads, Personas)
    ├── prompts.py               # Prompt templates
    ├── llm_client.py            # Gemini/Groq wrapper with deterministic offline mock
    ├── intake.py                # SSRF-protected intake extraction with safe URL validation
    ├── landing.py               # Landing page content generator
    ├── advertisements.py        # Exactly 3 ad variants generator
    ├── community.py             # Community post generator (Reddit, LinkedIn, X)
    ├── personas.py              # Synthetic persona evaluation (1-10 rating & reason)
    └── test_generation.py       # Unit test suite verifying generation functionality
```

---

## 3. Quick Start & Execution

### Running the Frontend
```bash
# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev
# The application will be live at http://localhost:3000
```

### Production Build & Typecheck
```bash
# Verify TypeScript strict types
npx tsc --noEmit

# Build production bundle
npm run build
```

### Running Python AI Generation Tests
```bash
# Run the Python unit test suite
python -m unittest generation/test_generation.py
```

---

## 4. Environment Variables (`.env`)

Create a `.env` file from `.env.example`:
```env
# Frontend API endpoint
VITE_API_BASE_URL=http://localhost:8000
VITE_ENABLE_DEMO_MODE=true

# Python AI Backend Secrets (Never exposed to browser)
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
LLM_PROVIDER=gemini # or groq
DEFAULT_MODEL=gemini-1.5-flash
```

---

## 5. Backend Integration & Hand-off

The frontend interacts with the team's backend contract strictly adhering to Sections 8 & 9 of the Project Brief:
- `POST /apps` — Create app
- `POST /apps/{id}/intake` — AI intake extraction
- `POST /apps/{id}/generate` — Landing and ad variants
- `GET /l/{app_id}` — Public landing page
- `POST /l/{app_id}/signup` — Waitlist capture
- `POST /l/{app_id}/price-click` — Fake-door price click
- `POST /events` — View/ad click events
- `POST /apps/{id}/resonance` — Synthetic persona test
- `POST /apps/{id}/score` — Score calculation
- `GET /apps/{id}/listing` — Verified badge data
- `POST /needs` — Create buyer need
- `GET /needs/{id}/matches` & `GET /apps/{id}/matches` — Ranked matches

When `VITE_ENABLE_DEMO_MODE=true` (or when the backend is offline), the typed API client seamlessly utilizes verified seed data from `src/api/seedData.ts`.

---

## 6. Ethical Transparency & Honesty

- **Pre-Launch Disclosures**: The fake-door price button clearly opens a modal explaining that the product is in pre-launch testing and no credit card or payment was taken.
- **Defensible Scoring**: Applications with fewer than 30 visitors honestly display an **Insufficient Data** state rather than an unfounded numeric score.
- **Persona Transparency**: Synthetic persona feedback carries only a 10% weight in scoring and is clearly labelled as simulated.
- **Valuation Multiples**: Flippa multiples (2.62x - 5.46x) carry an explicit 0.5 pre-revenue discount and a disclosure that multiples originate from larger transactions with historical earnings.
