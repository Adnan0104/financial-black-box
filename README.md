# Financial Black Box

Debug money like you debug code.

Financial Black Box is a financial investigation workspace. It ingests real transaction CSVs, deterministically detects discrepancies, enriches findings with investigation intelligence, visualizes financial relationships, and interprets evidence with a grounded AI Investigation Copilot.

The language model is an interpretation layer. It is not the source of truth.

## Architecture

```
CSV upload  →  in-memory ledger  →  deterministic discrepancy engine
                                         ↓
                               investigation intelligence
                                         ↓
                         verified facts / evidence / timeline / graph
                                         ↓
                            grounded AI Investigation Copilot
```

This is a **two-service** application:

| Layer | Stack | Role |
| --- | --- | --- |
| `frontend/` | Next.js | Investigation UI |
| `backend/` | FastAPI | CSV ingest, analysis, AI proxy |

The Python API does **not** run on Vercel. Deploy the frontend to Vercel and the backend to a Python host (Render, Railway, Fly.io, or similar).

## Local development

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
# source .venv/bin/activate  # macOS / Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Health check: `GET http://127.0.0.1:8000/api/health`

The app runs without an LLM key. Copilot then stays in offline mode and still shows deterministic facts.

### Frontend

```bash
cd frontend
npm install
copy .env.example .env.local   # Windows
# cp .env.example .env.local   # macOS / Linux
npm run dev
```

Open `http://localhost:3000`.

Optional QA dataset: `qa_test_data.csv` at the repo root.

## CSV contract

Required headers:

`id,timestamp,amount,currency,type,reference`

- `timestamp`: ISO-8601 (`YYYY-MM-DDTHH:MM:SS`)
- `type`: `debit` or `credit`
- Encoding: UTF-8 or UTF-16
- Max size: 5 MB / 10,000 rows

A successful upload **replaces** the current workspace dataset.

## LLM configuration (optional)

Keys stay on the backend. Copy `backend/.env.example` to `backend/.env` or a repo-root `.env`.

xAI / Grok (OpenAI-compatible):

```
LLM_PROVIDER=xAI
LLM_API_KEY=your_key_here
LLM_BASE_URL=https://api.x.ai/v1
LLM_MODEL=grok-3
```

Any OpenAI-compatible endpoint can be used by changing `LLM_BASE_URL` and `LLM_MODEL`. The application does not require a key to build or run.

## Deployment

### Frontend (Vercel)

1. Set the Vercel project **Root Directory** to `frontend`.
2. Set `NEXT_PUBLIC_API_URL` to the public backend URL **including** `/api`, for example `https://your-api.example.com/api`.
3. Build command: `npm run build`.

### Backend (separate Python host)

1. Install `backend/requirements.txt`.
2. Start: `uvicorn app.main:app --host 0.0.0.0 --port 8000`.
3. Set `CORS_ORIGINS` to the Vercel origin, for example `https://your-app.vercel.app`.
4. Optionally set `LLM_*` variables on the backend only.

In-memory storage resets when the backend process restarts. That is expected for this demo architecture.

## API

- `GET /api/health`
- `POST /api/transactions` — CSV upload
- `GET /api/transactions`
- `DELETE /api/transactions`
- `POST /api/analyze`
- `POST /api/investigate/ai`

## Tests

With the backend running:

```bash
python test_final_product_e2e.py
```

Provider parsing:

```bash
cd backend
python -c "import sys; sys.path.append('.'); import runpy; runpy.run_path('../test_ai_provider.py')"
```

From `backend/` with `PYTHONPATH=.`:

```bash
cd backend
set PYTHONPATH=.
python ../test_ai_provider.py
```
