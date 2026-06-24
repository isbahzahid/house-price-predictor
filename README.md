# IrisAI — California Housing Price Predictor

A minimal but complete full-stack ML system covering all three tiers:
**Next.js frontend** → **FastAPI AI backend** → **MongoDB**

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│              Next.js Frontend                    │
│  Landing (SSG) · Docs (SSR) · Dashboard (CSR)   │
└────────────────────┬────────────────────────────┘
                     │ JWT Bearer Token
┌────────────────────▼────────────────────────────┐
│               FastAPI Backend                    │
│  /register  /token  /predict  /metrics /history  │
└──────────┬──────────────────────────────────────┘
           │                         │
   ┌───────▼──────┐         ┌────────▼───────┐
   │   MongoDB     │         │  model.pkl      │
   │  users        │         │  scaler.pkl     │
   │  predictions  │         │  (app.state)    │
   │  metrics      │         └────────────────┘
   └───────────────┘
```

---

## Tier A — Frontend (Next.js)

| Page | Rendering | Why |
|------|-----------|-----|
| `/` (Landing) | **SSG** (`getStaticProps`) | Public, static — built at deploy time |
| `/docs` (Model Docs) | **SSR** (`getServerSideProps`) | Shows render timestamp per request |
| `/dashboard` | **CSR** (`useEffect` fetches) | Dynamic, auth-gated, real-time data |

**Data Visualization** (`MetricsPanel.js`):
- Bar chart: R², MAE, RMSE values side-by-side
- Radar chart: normalized performance scores
- All powered by **Recharts**

---

## Tier B — ML Pipeline (5 Stages)

### Stage 1 — Data Gathering (`pipeline.py`)
```python
fetch_california_housing(as_frame=True)  # 20,640 records
```
Raw rows validated via `HousingRecord` Pydantic model.

### Stage 2 — Data Cleaning
- Drop duplicates
- Drop NaN rows
- Remove outliers: `AveRooms > 50`, `AveOccup > 20`
- Remove target outliers beyond ±3σ

### Stage 3 — Feature Engineering
- **MinMaxScaler** applied to all 8 raw features
- **Derived feature**: `RoomsPerPerson = AveRooms / AveOccup`
- Scaler persisted as `scaler.pkl`

### Stage 4 — Model
- **Ridge Regression** (α=1.0) — handles correlated housing features
- Trained on 80% split, serialized as `model.pkl`
- Loaded into `app.state` at FastAPI startup for low-latency inference

### Stage 5 — Metrics (Regression)
| Metric | Description |
|--------|-------------|
| **R² Score** | Proportion of variance explained |
| **MAE** | Mean absolute error in $100k units |
| **RMSE** | Root mean squared error |

Metrics saved to MongoDB `metrics` collection on startup, exposed via `GET /metrics`.

---

## Tier C — Security (JWT + OAuth2)

### Registration — `POST /register`
```json
{ "username": "alice", "password": "secret123" }
```
Password hashed with **bcrypt** via `passlib`. Raw password never stored.

### Login — `POST /token`
```
Content-Type: application/x-www-form-urlencoded
username=alice&password=secret123
```
Returns: `{ "access_token": "<jwt>", "token_type": "bearer" }`

JWT is signed with HS256, expires in 30 minutes.

### Protected Routes
```python
# FastAPI Depends() injection — unauthenticated requests → 401 automatically
@router.post("/predict")
async def predict(current_user: Annotated[str, Depends(get_current_user)], ...):
```

---

## Quick Start

### Option A — Docker Compose (recommended)
```bash
docker-compose up --build
```

### Option B — Local Development

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
# → http://localhost:8000
# → http://localhost:8000/docs  (Swagger UI)
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

**MongoDB:** Must be running on `localhost:27017`
```bash
# macOS
brew services start mongodb-community

# Docker
docker run -d -p 27017:27017 mongo:7
```

---

## Environment Variables

**Backend** (`.env` in `/backend`):
```
MONGO_URI=mongodb://localhost:27017
DB_NAME=irisai
SECRET_KEY=your_secret_key_here
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

**Frontend** (`.env.local` in `/frontend`):
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## File Structure

```
irisai/
├── backend/
│   ├── main.py              # FastAPI app, lifespan startup
│   ├── config.py            # Settings via pydantic-settings
│   ├── database.py          # Motor async MongoDB client
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── models/
│   │   └── schemas.py       # All Pydantic models
│   ├── routers/
│   │   ├── auth.py          # /register, /token, get_current_user
│   │   └── ai.py            # /predict, /metrics, /history
│   └── ml/
│       └── pipeline.py      # 5-stage ML pipeline
├── frontend/
│   ├── pages/
│   │   ├── index.js         # SSG landing page
│   │   ├── docs.js          # SSR model documentation
│   │   ├── login.js         # Auth (register + login)
│   │   └── dashboard.js     # CSR AI workspace
│   ├── components/
│   │   ├── PredictForm.js   # Input form + result display
│   │   ├── MetricsPanel.js  # Recharts visualizations
│   │   └── HistoryTable.js  # Prediction history
│   ├── lib/
│   │   └── api.js           # All API calls with JWT headers
│   └── package.json
└── docker-compose.yml
```
