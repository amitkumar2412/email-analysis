from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Analysis, Email, User
from app.schemas import EmailListItem, EmailOut

router = APIRouter(prefix="/emails", tags=["emails"])


@router.get("", response_model=list[EmailListItem])
def list_emails(
    db: Session = Depends(get_db),
    user_id: Optional[str] = None,
    category: Optional[str] = None,
    priority: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
):
    query = (
        db.query(Email, Analysis, User)
        .join(User, User.id == Email.user_id)
        .outerjoin(Analysis, Analysis.email_id == Email.id)
    )
    if user_id:
        query = query.filter(User.user_id == user_id)
    if category:
        query = query.filter(Analysis.category == category)
    if priority:
        query = query.filter(Analysis.priority == priority)

    query = query.order_by(Email.received_at.desc()).offset(skip).limit(limit)

    results = []
    for email, analysis, user in query.all():
        results.append(
            EmailListItem(
                id=email.id,
                user_id=user.user_id,
                sender=email.sender,
                subject=email.subject,
                received_at=email.received_at,
                category=analysis.category if analysis else None,
                priority=analysis.priority if analysis else None,
                sentiment_score=analysis.sentiment_score if analysis else None,
            )
        )
    return results


@router.get("/{email_id}", response_model=EmailOut)
def get_email(email_id: int, db: Session = Depends(get_db)):
    email = (
        db.query(Email)
        .options(joinedload(Email.analysis), joinedload(Email.user))
        .filter(Email.id == email_id)
        .first()
    )
    if email is None:
        raise HTTPException(status_code=404, detail="Email not found")

    return EmailOut(
        id=email.id,
        user_id=email.user.user_id,
        sender=email.sender,
        subject=email.subject,
        body=email.body,
        received_at=email.received_at,
        source=email.source,
        analysis=email.analysis,
    )
