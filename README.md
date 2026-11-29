# TractionLab Monorepo

TractionLab is a pre-launch demand validation and intelligence platform for vibe-coded and indie applications.

```text
tractionlab/
├── backend/          # FastAPI + SQLite demand testing & scoring backend
├── frontend/         # React + Vite + TypeScript dashboard & public pages
├── docs/             # Design reference and brief documentation
└── README.md
```

## Quick Start

### 1. Backend Setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python seed.py
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 3. Testing
```bash
cd backend
pytest tests/ -v
```
