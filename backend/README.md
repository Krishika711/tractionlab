# TractionLab — Backend, Data & Tracking Stream

Backend service for **TractionLab**, a platform where builders submit pre-revenue apps, run lightweight demand tests (waitlist signups, page views, fake-door pre-order clicks), and obtain an objective Demand Score with confidence intervals and revenue ranges.

---

## Tech Stack
- **Python 3.11+**
- **FastAPI** + **Uvicorn**
- **SQLite** (`tractionlab.db`) via Python's built-in `sqlite3` module (no ORM)
- **Jinja2** templates + responsive, mobile-optimized CSS
- **python-dotenv** for configuration
- **Structured JSON Logging** + `/health` monitoring
- **pytest** + **httpx** for comprehensive unit and integration tests

---

## Project Structure
```text
tractionlab/
├── main.py                    # FastAPI application, CORS, structured logger, /health
├── db.py                      # SQLite connection helper & init_db()
├── schema.sql                 # Database contract (10 tables, indexes, constraints)
├── Procfile                   # Deployment process file for web hosting
├── render.yaml                # Render Blueprint deployment configuration
├── routers/
│   ├── apps.py                # POST /apps, /intake, /generate, GET /metrics, /listing, /matches
│   ├── landing.py             # GET /l/{id}, POST /l/{id}/signup, POST /l/{id}/price-click
│   ├── events.py              # POST /events (view, ad_click, reply)
│   ├── scoring.py             # POST /apps/{id}/score (with optional builder inputs)
│   └── needs.py               # POST /needs, GET /needs/{id}/matches
├── services/
│   ├── tracking.py            # 30-day httponly visitor_id cookie + immediate event logging
│   └── metrics.py             # Aggregate unique visitors (COUNT(DISTINCT)) and event counts
├── integrations/
│   ├── scoring_stub.py        # Scoring module wrapper (contract with Saanvi)
│   └── generators_stub.py     # Intake & ad/landing variant generator (contract with Basant)
├── templates/
│   ├── base.html              # HTML5 base layout
│   └── landing.html           # Public, mobile-friendly landing page
├── static/
│   └── style.css              # Responsive landing page styling
├── seed.py                    # Seeds 3 apps (strong, weak, thin <30 visitors) + events + needs
├── tests/
│   ├── test_backend.py        # 14 tests: API, cookies, metrics, health, scoring, deduplication
│   └── test_*.py              # Scoring & matching module test suites (32 tests)
├── requirements.txt           # Frozen package dependencies
├── .env.example & .env        # DB_PATH configuration
└── README.md
```

---

## Setup & Local Installation

### 1. Create and Activate Virtual Environment
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables
```bash
cp .env.example .env
```
*(Defaults to `DB_PATH=tractionlab.db`)*

---

## Run Locally

Start the local development server:
```bash
source .venv/bin/activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
- **API Docs (Swagger UI):** [http://localhost:8000/docs](http://localhost:8000/docs)
- **Health Check:** [http://localhost:8000/health](http://localhost:8000/health)
- **Sample Landing Page:** [http://localhost:8000/l/app-notestack](http://localhost:8000/l/app-notestack)

---

## Seed Sample Data

Populates the database with 3 sample apps, synthetic events, and buyer needs:
```bash
python seed.py
```
- **App 1 (`app-notestack`):** Strong traction (200 visitors, 28 signups, 8 price clicks)
- **App 2 (`app-pettrackr`):** Weak traction (60 visitors, 4 signups, 0 price clicks)
- **App 3 (`app-gigdash`):** Thin data (< 30 visitors: 18 visitors → triggers `"Insufficient data"`)

---

## Run Tests

Run the full test suite (all 46 tests across backend and scoring core):
```bash
pytest tests/ -v
```

---

## Live Signals & Demand Scoring API

### 1. Live Signals Polling (`GET /apps/{id}/metrics`)
Builder dashboard polls this endpoint for real-time demand signals:
```json
// GET /apps/app-notestack/metrics
{
  "app_id": "app-notestack",
  "status": "scored",
  "visitors": 200,
  "signups": 28,
  "price_clicks": 8,
  "ad_clicks": 14,
  "replies": 3,
  "metrics": {
    "visitors": 200,
    "signups": 28,
    "price_clicks": 8,
    "ad_clicks": 14,
    "replies": 3
  }
}
```

### 2. Computing Demand Score (`POST /apps/{id}/score`)
Builds inputs from the `events` table (visitors, signups, price clicks, ad clicks, replies) and app metadata (price, reachable audience, margin).
Accepts **optional** builder-supplied fields:
```bash
curl -X POST http://localhost:8000/apps/app-notestack/score \
  -H "Content-Type: application/json" \
  -d '{
    "ad_impressions": 500,
    "messages_sent": 40,
    "market_pull_discussions": 12,
    "competitor_count": 3,
    "resonance_mean": 7.2
  }'
```
Returns the computed score band, confidence, revenue/valuation range, and all inputs used. Sets `apps.status` to `'scored'`.

---

## Deployment (Render & Cloud Hosting)

### Deploying to Render (Free Tier)
1. Push this repository to GitHub or GitLab.
2. In the [Render Dashboard](https://dashboard.render.com), click **New +** > **Web Service**.
3. Connect your repository.
4. Configure service settings:
   - **Environment:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt && python seed.py`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Under **Environment Variables**, add:
   - `DB_PATH` = `tractionlab.db`
   - `PYTHON_VERSION` = `3.11.9`
6. Click **Deploy Web Service**. Render will assign a public URL (e.g. `https://tractionlab-api.onrender.com`).

Alternatively, Render will automatically detect the included `render.yaml` Blueprint or `Procfile`.

### Important Note on SQLite Persistence on Free Tiers
> [!WARNING]
> **Ephemeral Filesystem on Free Tiers:** Free instances on cloud platforms (such as Render or Railway) use ephemeral container filesystems. When a free instance spins down due to inactivity (after ~15 minutes) or restarts, files written to local disk (including SQLite `.db` files) will revert back to the build state.
> 
> **Production Recommendations:**
> 1. **Render Persistent Disk:** Attach a persistent disk mounted at `/var/data` and set `DB_PATH=/var/data/tractionlab.db`.
> 2. **Cloud Database:** When scaling beyond the demo, switch the single connection helper in `db.py` to PostgreSQL or Supabase.

---

## Structured Logging & Health Check

- **Structured Logging:** All incoming HTTP requests and errors are emitted as structured JSON on standard output, logging timestamp, HTTP method, route, status code, latency (ms), and client IP.
- **Health Check (`GET /health`):** Verifies the server is online and executes an active check on the SQLite connection.
```json
// GET /health
{
  "status": "healthy",
  "service": "tractionlab",
  "database": "connected"
}
```

---

## How to Verify Landing Page on a Phone (View, Signup, Price Click)

When opened on a mobile device (either via Render's public URL `https://your-service.onrender.com/l/app-notestack` or locally over Wi-Fi `http://<your-mac-local-ip>:8000/l/app-notestack`):

### 1. Verification Steps
1. **Visit the page on your phone:**
   Open `https://<public-url>/l/app-notestack` (or local IP) in your mobile browser (Safari/Chrome).
   - An HTTP-only `visitor_id` cookie is created for 30 days.
   - An immediate `'view'` event is recorded in the database.
2. **Submit the waitlist form:**
   Enter an email (e.g. `mobile_tester@gmail.com`) and tap **"Request Early Access"**.
   - The UI displays: *"You're on the waitlist!"*.
   - A `'signup'` event is logged and the email is saved to `waitlist`. Submitting again deduplicates gracefully.
3. **Tap the Pre-Order button:**
   Tap **"Pre-order Now"**.
   - An informative alert appears: *"This product is not available yet. No payment has been taken."*
   - A `'price_click'` event is recorded. No payment details are ever asked for or collected.

### 2. Verify Directly in SQLite
Run the following commands in your terminal to see the live records:

```bash
# 1. View recent waitlist signups
sqlite3 tractionlab.db "SELECT id, app_id, visitor_id, email, created_at FROM waitlist ORDER BY created_at DESC LIMIT 5;"

# 2. View recent tracking events (view, signup, price_click)
sqlite3 tractionlab.db "SELECT id, app_id, visitor_id, type, created_at FROM events WHERE type IN ('view', 'signup', 'price_click') ORDER BY created_at DESC LIMIT 10;"

# 3. View live polled metrics for the app
sqlite3 tractionlab.db "SELECT COUNT(DISTINCT visitor_id) AS visitors, COUNT(DISTINCT CASE WHEN type = 'signup' THEN visitor_id END) AS signups, COUNT(CASE WHEN type = 'price_click' THEN 1 END) AS price_clicks FROM events WHERE app_id = 'app-notestack';"
```
