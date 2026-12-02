# Chatbot Email Analyzer

Ingests bulk business email (CSV export or raw `.eml` files), classifies each
message with Gemini into `positive / moderate / negative / bogus / avoiding / other`
plus a priority, sentiment score, and a suggested next action, then surfaces it
all in a management dashboard (per-category breakdown, volume over time,
per-user trends).

## Stack

- **Backend**: FastAPI + SQLAlchemy (SQLite by default) + Google Gen AI SDK (Gemini)
- **Frontend**: Next.js (App Router) + Tailwind + Recharts

## Setup

### Backend

```
cd backend
python -m venv venv
./venv/Scripts/activate        # Windows
pip install -r requirements.txt
cp .env.example .env           # then set GEMINI_API_KEY
uvicorn app.main:app --reload --port 8000
```

### Frontend

```
cd frontend
npm install
cp .env.example .env           # only needed if API isn't on localhost:8000
npm run dev
```

Open http://localhost:3000.

## Workflow

1. **Upload** — go to the Upload tab and import a CSV (`user_id`, `body` required;
   `sender`, `subject`, `received_at`, `message_id` optional) or a batch of `.eml`
   files. A sample file is at `backend/sample_data/sample_emails.csv`.
2. **Analyze** — on the Dashboard, click "Analyze N pending". This calls Gemini
   once per unanalyzed email (bounded concurrency via `MAX_CONCURRENT_ANALYSIS`,
   default 8) and streams progress until done.
3. **Review** — the Dashboard shows category/priority breakdowns, a volume
   timeline, and a per-user table (dominant category, average sentiment, last
   contact). The Emails tab lists/filters individual messages; each detail page
   shows Gemini's summary, suggested action, and reasoning.

## Scaling to real inboxes

This MVP takes files. To go further:

- **Live ingestion**: add a poller/webhook (Gmail API, Microsoft Graph, or an
  inbound-parse webhook from a service like SendGrid/Mailgun) that calls the
  same `upload` insert path on new mail.
- **Cost at high volume**: for very large backlogs, switch `analyzer.py` to the
  Gemini **Batch Mode API** (async, cheaper, built for exactly this kind of
  bulk classification) instead of one live call per email.
- **Cheaper triage tier**: route routine mail through a cheaper/faster model
  (e.g. Gemini Flash-Lite) and only escalate ambiguous/negative/bogus-flagged
  messages to a stronger model (e.g. Gemini Pro) for deeper analysis.
- **Postgres**: swap `DATABASE_URL` in `backend/.env` — the SQLAlchemy models
  don't change.

## Project layout

```
backend/app/
  models.py          User / Email / Analysis tables
  schemas.py          API request/response models + category & priority enums
  services/
    email_parser.py   CSV + .eml parsing
    analyzer.py        Gemini classification + concurrent batch runner
  routers/
    upload.py, emails.py, analysis.py, stats.py
frontend/
  app/                 Dashboard (/), Emails (/emails, /emails/[id]), Upload (/upload)
  components/          Charts, badges, tables, nav
  lib/                 API client, category/priority metadata
```
