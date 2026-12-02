import asyncio
import datetime
import enum
import logging

from google import genai
from google.genai import types
from pydantic import BaseModel

from app.config import settings
from app.database import SessionLocal
from app.models import Analysis, Email
from app.schemas import CATEGORIES, PRIORITIES

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an analyst helping a management team triage inbound business email \
at scale. For each email, classify it so leadership can quickly judge the nature of the \
sender's intent and decide where to focus attention or spend (support staffing, refunds, \
sales follow-up, fraud review, etc).

Categories (pick exactly one):
- positive: satisfied, appreciative, or enthusiastic about the business/product/service.
- moderate: neutral, mixed, or mildly opinionated; no strong sentiment either way.
- negative: dissatisfied, frustrated, complaining, or reporting a real problem.
- bogus: spam, scam, phishing, irrelevant, or clearly not a genuine business inquiry.
- avoiding: evasive, non-committal, stalling, or deflecting a direct question/request \
(e.g. dodging a payment, avoiding a commitment, vague non-answers).
- other: genuine email that doesn't fit the above (e.g. purely informational, out-of-office).

Be decisive and consistent. Base the classification only on the email content given."""

Category = enum.Enum("Category", {c: c for c in CATEGORIES}, type=str)
Priority = enum.Enum("Priority", {p: p for p in PRIORITIES}, type=str)


class EmailClassification(BaseModel):
    category: Category
    sentiment_score: float
    priority: Priority
    confidence: float
    summary: str
    suggested_action: str
    reasoning: str


_client: genai.Client | None = None


def get_client() -> genai.Client:
    global _client
    if _client is None:
        _client = genai.Client(api_key=settings.gemini_api_key)
    return _client


class AnalysisJobStatus:
    def __init__(self) -> None:
        self.running = False
        self.processed = 0
        self.total = 0
        self.failed = 0
        self.started_at: datetime.datetime | None = None
        self.finished_at: datetime.datetime | None = None
        self._lock = asyncio.Lock()

    def to_dict(self) -> dict:
        return {
            "running": self.running,
            "processed": self.processed,
            "total": self.total,
            "failed": self.failed,
            "started_at": self.started_at,
            "finished_at": self.finished_at,
        }


job_status = AnalysisJobStatus()


async def classify_email(subject: str | None, body: str, sender: str | None) -> dict:
    client = get_client()
    user_content = f"From: {sender or 'unknown'}\nSubject: {subject or '(no subject)'}\n\n{body}"

    response = await client.aio.models.generate_content(
        model=settings.gemini_model,
        contents=user_content,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
            response_schema=EmailClassification,
        ),
    )

    parsed: EmailClassification | None = response.parsed
    if parsed is None:
        raise RuntimeError("Gemini did not return a valid classification")

    result = parsed.model_dump()
    result["category"] = str(parsed.category.value)
    result["priority"] = str(parsed.priority.value)
    return result


async def _analyze_one(email_id: int, subject: str | None, body: str, sender: str | None) -> None:
    result = await classify_email(subject, body, sender)

    db = SessionLocal()
    try:
        analysis = Analysis(
            email_id=email_id,
            category=result["category"],
            sentiment_score=float(result["sentiment_score"]),
            priority=result["priority"],
            confidence=float(result["confidence"]),
            summary=result["summary"],
            suggested_action=result["suggested_action"],
            reasoning=result["reasoning"],
            model=settings.gemini_model,
        )
        db.add(analysis)
        db.commit()
    finally:
        db.close()


async def run_analysis(limit: int | None = None) -> None:
    if job_status.running:
        return

    db = SessionLocal()
    try:
        query = (
            db.query(Email)
            .outerjoin(Analysis, Analysis.email_id == Email.id)
            .filter(Analysis.id.is_(None))
        )
        if limit:
            query = query.limit(limit)
        pending = [(e.id, e.subject, e.body, e.sender) for e in query.all()]
    finally:
        db.close()

    job_status.running = True
    job_status.processed = 0
    job_status.failed = 0
    job_status.total = len(pending)
    job_status.started_at = datetime.datetime.utcnow()
    job_status.finished_at = None

    semaphore = asyncio.Semaphore(settings.max_concurrent_analysis)

    async def worker(item: tuple[int, str | None, str, str | None]) -> None:
        email_id, subject, body, sender = item
        async with semaphore:
            try:
                await _analyze_one(email_id, subject, body, sender)
                job_status.processed += 1
            except Exception:
                logger.exception("Failed to analyze email %s", email_id)
                job_status.failed += 1

    try:
        await asyncio.gather(*(worker(item) for item in pending))
    finally:
        job_status.running = False
        job_status.finished_at = datetime.datetime.utcnow()
