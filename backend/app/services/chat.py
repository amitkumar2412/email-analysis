import json
import logging

from google.genai import types
from sqlalchemy.orm import Session

from app.config import settings
from app.models import Analysis, Email, User
from app.services.analyzer import get_client

logger = logging.getLogger(__name__)

SYSTEM_TEMPLATE = """You are the analytics assistant embedded in an email-triage dashboard. \
Answer the user's question using ONLY the data snapshot below — never invent numbers or \
emails that aren't in it. Be concise (a few sentences, or a short list for multiple items). \
If the data can't answer the question, say so plainly instead of guessing. If asked something \
unrelated to this app's email data, briefly redirect to what you can help with (volume, \
categories, priorities, sentiment, and per-user breakdowns).

Data snapshot (JSON, most recent {count} emails of {total} total):
{data}
"""

MAX_EMAILS_IN_CONTEXT = 300

FALLBACK_REPLY = "I'm having trouble answering right now — please try again in a moment."


def _build_context(db: Session) -> tuple[str, int, int]:
    total_emails = db.query(Email).count()

    rows = (
        db.query(Email, Analysis, User)
        .join(User, User.id == Email.user_id)
        .outerjoin(Analysis, Analysis.email_id == Email.id)
        .order_by(Email.received_at.desc())
        .limit(MAX_EMAILS_IN_CONTEXT)
        .all()
    )

    emails = []
    for email, analysis, user in rows:
        emails.append(
            {
                "id": email.id,
                "user_id": user.user_id,
                "subject": email.subject,
                "received_at": email.received_at.isoformat(),
                "category": analysis.category if analysis else None,
                "priority": analysis.priority if analysis else None,
                "sentiment_score": analysis.sentiment_score if analysis else None,
            }
        )

    data = json.dumps({"emails": emails}, default=str)
    return data, len(emails), total_emails


async def answer_question(message: str, history: list[dict], db: Session) -> str:
    data, count, total = _build_context(db)

    contents = []
    for turn in history:
        role = "model" if turn["role"] == "assistant" else "user"
        contents.append(types.Content(role=role, parts=[types.Part(text=turn["content"])]))
    contents.append(types.Content(role="user", parts=[types.Part(text=message)]))

    try:
        client = get_client()
        response = await client.aio.models.generate_content(
            model=settings.gemini_model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_TEMPLATE.format(count=count, total=total, data=data),
            ),
        )
    except Exception:
        logger.exception("Chat request to Gemini failed")
        return FALLBACK_REPLY

    return response.text or FALLBACK_REPLY
